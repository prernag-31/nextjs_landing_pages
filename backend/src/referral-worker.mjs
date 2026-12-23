import { lsqUrl } from "./providers/lsq-url.mjs";
import { referralPayload } from "./providers/referral-mapping.mjs";
import { setTimeout as delay } from "node:timers/promises";
const validId = (value) =>
  /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value || "");
const phone = (value) =>
  String(value || "")
    .replace(/\D/g, "")
    .replace(/^91(?=\d{10}$)/, "");
const fail = (code) => {
  throw Error(code);
};
const text = value => String(value ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
export function referralVerification(lead, data, workflow) {
  const expected = text(data.name || [data.fname, data.lname].filter(Boolean).join(" "));
  return {
    id_matches: validId(workflow.referral_id) && lead?.ProspectID === workflow.referral_id,
    phone_matches: Boolean(data.phone) && [lead?.Phone, lead?.Mobile].some(p => phone(p) === phone(data.phone)),
    email_matches: Boolean(data.email) && text(lead?.EmailAddress).toLowerCase() === text(data.email).toLowerCase(),
    name_matches: Boolean(expected) && (text(lead?.FirstName) === expected || text([lead?.FirstName, lead?.LastName].filter(Boolean).join(" ")) === expected),
    owner_matches: validId(workflow.owner_id) && lead?.OwnerId === workflow.owner_id,
  };
}
export function selectOpportunity(
  records,
  leadId,
  field = "",
  value = "",
  savedId = "",
) {
  let matches = records.filter(
    (r) =>
      r.ProspectId === leadId &&
      validId(r.OpportunityId) &&
      (savedId || !field || String(r[field] ?? "") === value) &&
      (!savedId || r.OpportunityId === savedId),
  );
  if (!matches.length) fail("LSQ_OPPORTUNITY_MISSING");
  if (matches.length === 1) return matches[0];
  if (field || savedId) fail("LSQ_OPPORTUNITY_NOT_UNIQUE");
  if (
    matches.some(
      (r) => !Number.isFinite(Date.parse(r.PACreatedOn || r.CreatedOn || "")),
    )
  )
    fail("LSQ_OPPORTUNITY_DATE_MISSING");
  matches.sort(
    (a, b) =>
      Date.parse(b.PACreatedOn || b.CreatedOn) -
      Date.parse(a.PACreatedOn || a.CreatedOn),
  );
  if (
    Date.parse(matches[0].PACreatedOn || matches[0].CreatedOn) ===
    Date.parse(matches[1].PACreatedOn || matches[1].CreatedOn)
  )
    fail("LSQ_OPPORTUNITY_NOT_UNIQUE");
  return matches[0];
}
export function createReferralWorker({
  store,
  env = process.env,
  fetcher = fetch,
  log = console.info,
  sleep = delay,
  now = Date.now,
}) {
  let nextRequestAt = 0, cooldownUntil = 0, diagnosed = false, reconciled = false;
  async function request(endpoint, params = {}, body) {
    // Reserve provider capacity for interactive submissions; never burst through pages.
    await sleep(Math.max(0, nextRequestAt - now()));
    nextRequestAt = now() + 500;
    const response = await fetcher(
      lsqUrl(env.LSQ_API_BASE_URL, endpoint, {
        ...params,
        accessKey: env.LSQ_ACCESS_KEY,
        secretKey: env.LSQ_SECRET_KEY,
      }),
      {
        method: body === undefined ? "GET" : "POST",
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!response.ok) {
      const error = Error("LSQ_HTTP_" + response.status);
      error.providerStatus=response.status;
      if (response.status === 429) {
        const header = response.headers?.get("retry-after");
        const seconds = header && /^\d+(?:\.\d+)?$/.test(header.trim())
          ? Number(header) : header ? (Date.parse(header) - now()) / 1000 : 0;
        error.retryMinutes = Number.isFinite(seconds) ? Math.max(1, Math.ceil(seconds / 60)) : 1;
      }
      throw error;
    }
    return response.json();
  }
  async function byPhone(number) {
    const rows = await request("RetrieveLeadByPhoneNumber", { phone: number });
    if (!Array.isArray(rows)) fail("LSQ_PHONE_RESPONSE_INVALID");
    if (!rows.length) return null;
    if (
      rows.length !== 1 ||
      !validId(rows[0].ProspectID) ||
      ![rows[0].Phone, rows[0].Mobile].some((p) => phone(p) === phone(number))
    )
      fail("LSQ_PHONE_RESPONSE_INVALID");
    return rows[0];
  }
  async function byId(id) {
    if (!validId(id)) fail("LSQ_CAPTURE_NOT_VERIFIED");
    const rows = await request("Leads.GetById", { id });
    if (!Array.isArray(rows) || rows.length !== 1 || rows[0].ProspectID !== id)
      fail("LSQ_CAPTURE_NOT_VERIFIED");
    return rows[0];
  }
  async function process(job) {
    const parent = job.parent,
      data = job.payload,
      workflow = { ...job.workflow };
    const checkpoint = async (patch) => {
      Object.assign(workflow, patch);
      await store.checkpointReferral(job.id, workflow);
    };
    if (
      !parent ||
      parent.delivery !== "sent" ||
      (parent.otp_required && !parent.otp_verified) ||
      data.terms !== "yes" ||
      phone(data.phone) === phone(parent.payload.phone) ||
      data.email.toLowerCase() === parent.payload.email.toLowerCase()
    )
      fail("REFERRAL_IDENTITY_CONFLICT");
    const original = await byPhone(parent.payload.phone);
    if (
      !original ||
      (parent.payload._lsq_prospect_id && parent.payload._lsq_prospect_id!==original.ProspectID) ||
      String(original.EmailAddress||'').trim().toLowerCase()!==parent.payload.email.trim().toLowerCase() ||
      data.email.toLowerCase() ===
        String(original.EmailAddress || "").toLowerCase()
    )
      fail("REFERRAL_IDENTITY_CONFLICT");
    if (workflow.original_id && workflow.original_id !== original.ProspectID)
      fail("REFERRAL_IDENTITY_CONFLICT");
    await checkpoint({ original_id: original.ProspectID });
    const matchField = env.LSQ_OPPORTUNITY_MATCH_FIELD || "",
      matchValue = env.LSQ_OPPORTUNITY_MATCH_VALUE || "";
    if (
      Boolean(matchField) !== Boolean(matchValue) ||
      (matchField && !/^[A-Za-z][A-Za-z0-9_]*$/.test(matchField))
    )
      fail("REFERRAL_CONFIGURATION_INVALID");
    let records = new Map(),
      total;
    for (let page = 1; page <= 20; page++) {
      const result = await request(
        "GetOpportunitiesOfLead",
        {
          leadId: original.ProspectID,
          ...(env.LSQ_OPPORTUNITY_TYPE
            ? { opportunityType: env.LSQ_OPPORTUNITY_TYPE }
            : {}),
        },
        {
          Paging: { PageIndex: page, PageSize: 100 },
          Sorting: { ColumnName: "PACreatedOn", Direction: "1" },
        },
      );
      if (
        !Array.isArray(result.List) ||
        !Number.isInteger(Number(result.RecordCount)) ||
        Number(result.RecordCount) < 0 ||
        (total !== undefined && total !== Number(result.RecordCount))
      ) {
        log(JSON.stringify({ event: "referral_paging_invalid", reference: job.id, page,
          list_present: Array.isArray(result.List), count_valid: Number.isInteger(Number(result.RecordCount)),
          count_changed: total !== undefined && total !== Number(result.RecordCount) }));
        fail("LSQ_OPPORTUNITY_RESPONSE_INVALID");
      }
      total = Number(result.RecordCount);
      const before = records.size;
      for (const record of result.List) {
        if (!validId(record.OpportunityId) || record.ProspectId !== original.ProspectID) {
          log(JSON.stringify({ event: "referral_opportunity_invalid", reference: job.id, page,
            id_present: Boolean(record.OpportunityId), id_valid: validId(record.OpportunityId),
            lead_present: Boolean(record.ProspectId), lead_matches: record.ProspectId === original.ProspectID }));
          fail("LSQ_OPPORTUNITY_RESPONSE_INVALID");
        }
        const prior = records.get(record.OpportunityId);
        if (prior && JSON.stringify(prior) !== JSON.stringify(record))
          fail("LSQ_OPPORTUNITY_RESPONSE_CHANGED");
        records.set(record.OpportunityId, record);
      }
      if (records.size === total) break;
      if (records.size > total) fail("LSQ_OPPORTUNITY_RESPONSE_CHANGED");
      if (records.size === before) {
        log(JSON.stringify({ event: "referral_paging_incomplete", reference: job.id, page, expected: total, received: records.size }));
        fail("LSQ_OPPORTUNITY_PAGING_INCOMPLETE");
      }
    }
    if (
      records.size !== total
    )
      fail("LSQ_OPPORTUNITY_PAGING_INCOMPLETE");
    const opportunity = selectOpportunity(
      [...records.values()],
      original.ProspectID,
      matchField,
      matchValue,
      workflow.opportunity_id,
    );
    const details = await request("GetOpportunityDetails", {
      OpportunityId: opportunity.OpportunityId,
    });
    if (
      details.ID !== opportunity.OpportunityId ||
      !Array.isArray(details.Fields)
    )
      fail("LSQ_OPPORTUNITY_DETAILS_INVALID");
    const owner = details.Fields.find(
      (f) => f.SchemaName === "Owner" && validId(f.Value),
    )?.Value;
    if (!owner) fail("LSQ_OWNER_MISSING");
    await checkpoint({
      opportunity_id: opportunity.OpportunityId,
      owner_id: owner,
    });
    let lead = await byPhone(data.phone);
    if (lead?.ProspectID === original.ProspectID)
      fail("REFERRAL_IDENTITY_CONFLICT");
    if (!workflow.referral_id && workflow.stage !== "capture_in_flight") {
      await checkpoint({
        stage: "capture_in_flight",
        prior_id: lead?.ProspectID || null,
      });
      let result;
      try {
        result=await request('Lead.Capture',{},referralPayload(data,parent.payload,owner));
      } catch(error) {
        // Only an explicit provider rate-limit rejection may release the capture intent.
        // Timeouts, malformed replies and uncertain writes must retain capture_in_flight.
        if(error?.message==='LSQ_HTTP_429' && error.providerStatus===429)
          await checkpoint({stage:'waiting_for_opportunity'});
        throw error;
      }
      const captured = result.Message?.RelatedId;
      if (result.Status !== "Success" || !validId(captured))
        fail("REFERRAL_CAPTURE_REVIEW_REQUIRED");
      if (
        captured === original.ProspectID ||
        (workflow.prior_id && captured !== workflow.prior_id)
      )
        fail("REFERRAL_IDENTITY_CONFLICT");
      await checkpoint({ stage: "capture_confirmed", referral_id: captured });
      lead = await byPhone(data.phone);
    }
    if (!lead) fail("LSQ_REFERRAL_NOT_VISIBLE");
    if (workflow.referral_id) lead = await byId(workflow.referral_id);
    const verified = referralVerification(lead, data, { ...workflow, referral_id: workflow.referral_id || lead.ProspectID, owner_id: owner });
    if (!verified.id_matches || !verified.phone_matches || !verified.email_matches || !verified.name_matches)
      fail("LSQ_CAPTURE_NOT_VERIFIED");
    if (!workflow.referral_id) {
      if (workflow.prior_id) fail("REFERRAL_CAPTURE_REVIEW_REQUIRED");
      await checkpoint({
        stage: "capture_confirmed",
        referral_id: lead.ProspectID,
      });
    }
    if (lead.OwnerId !== owner) {
      const result = await request("Lead.Update", { leadId: lead.ProspectID }, [
        { Attribute: "OwnerId", Value: owner },
      ]);
      if (result.Status !== "Success") fail("LSQ_OWNER_UPDATE_FAILED");
      lead = await byPhone(data.phone);
    }
    if (lead?.ProspectID !== workflow.referral_id || lead.OwnerId !== owner)
      fail("LSQ_OWNER_UNVERIFIED");
    await checkpoint({ stage: "completed" });
    await store.finishReferral(job.id, "sent", null, 0);
  }
  return async function run() {
    const stats = { processed: 0, sent: 0, retried: 0, review: 0 };
    if (now() < cooldownUntil) return stats;
    if (!reconciled && store.capturedReferral) {
      reconciled = true;
      try {
        const job = await store.capturedReferral();
        if (job && validId(job.workflow.referral_id) && validId(job.workflow.opportunity_id) && validId(job.workflow.owner_id)) {
          const lead = await byId(job.workflow.referral_id);
          const flags = referralVerification(lead, job.payload, job.workflow);
          const details = await request("GetOpportunityDetails", { OpportunityId: job.workflow.opportunity_id });
          flags.opportunity_matches = details.ID === job.workflow.opportunity_id && details.Fields?.some(f => f.SchemaName === "Owner" && f.Value === job.workflow.owner_id) === true;
          log(JSON.stringify({ event: "referral_capture_verification", reference: job.id, ...flags }));
          if (Object.values(flags).every(Boolean)) {
            await store.reconcileCapturedReferral(job);
            log(JSON.stringify({ event: "referral_capture_reconciled", reference: job.id }));
          }
        }
      } catch (error) {
        if (error.message === "LSQ_HTTP_429") { cooldownUntil = now() + (error.retryMinutes || 1) * 60000; return stats; }
        log(JSON.stringify({ event: "referral_capture_reconciliation_unavailable" }));
      }
    }
    // One read-only probe diagnoses a pending incompatible response without replaying capture.
    if (!diagnosed && store.referralDiagnostic) {
      diagnosed = true;
      try {
        const pending = await store.referralDiagnostic();
        if (pending && validId(pending.workflow?.original_id)) {
          const result = await request("GetOpportunitiesOfLead", { leadId: pending.workflow.original_id,
            ...(env.LSQ_OPPORTUNITY_TYPE ? { opportunityType: env.LSQ_OPPORTUNITY_TYPE } : {}) },
            { Paging: { PageIndex: 1, PageSize: 100 }, Sorting: { ColumnName: "PACreatedOn", Direction: "1" } });
          log(JSON.stringify({ event: "referral_response_shape", reference: pending.id,
            list_present: Array.isArray(result.List), record_count: Number(result.RecordCount),
            rows: Array.isArray(result.List) ? result.List.map(r => ({ id_present: Boolean(r.OpportunityId), id_valid: validId(r.OpportunityId), lead_present: Boolean(r.ProspectId), lead_matches: r.ProspectId === pending.workflow.original_id,
              fields: ["OpportunityId", "ProspectId", "Owner", "PACreatedOn", "CreatedOn"].filter(k => Object.hasOwn(r, k)) })) : [] }));
        }
      } catch (error) {
        if (error.message === "LSQ_HTTP_429") { cooldownUntil = now() + (error.retryMinutes || 1) * 60000; return stats; }
        log(JSON.stringify({ event: "referral_response_probe_unavailable" }));
      }
    }
    // One atomic claim at a time bounds provider load; DB also excludes concurrent same-phone jobs.
    for (let i = 0; i < 10; i++) {
      const job = await store.claimReferral();
      if (!job) break;
      stats.processed++;
      try {
        await process(job);
        stats.sent++;
      } catch (error) {
        const code = /^(LSQ|REFERRAL)_[A-Z0-9_]{1,70}$/.test(error.message)
          ? error.message
          : "REFERRAL_TRANSPORT_FAILED";
        const permanent =
          /IDENTITY_CONFLICT|CONFIGURATION_INVALID|CAPTURE_REVIEW_REQUIRED/.test(
            code,
          ) ||
          (/^LSQ_HTTP_4\d\d$/.test(code) &&
            !["LSQ_HTTP_408", "LSQ_HTTP_409", "LSQ_HTTP_429"].includes(code));
        const review = permanent || job.attempts >= 5;
        const minutes = Math.max(error.retryMinutes || 0, [
          "LSQ_OPPORTUNITY_MISSING",
          "LSQ_OWNER_MISSING",
        ].includes(code)
          ? 1
          : Math.min(15, 2 ** Math.max(0, job.attempts - 1)));
        await store.finishReferral(
          job.id,
          review ? "review" : "pending",
          code,
          minutes,
        );
        stats[review ? "review" : "retried"]++;
        log(
          JSON.stringify({
            event: "referral_job",
            reference: job.id,
            stage: review ? "review" : "retry_scheduled",
            code,
          }),
        );
        if (code === "LSQ_HTTP_429") {
          cooldownUntil = now() + minutes * 60000;
          break;
        }
      }
    }
    log(JSON.stringify({ event: "referral_worker_completed", ...stats }));
    return stats;
  };
}
