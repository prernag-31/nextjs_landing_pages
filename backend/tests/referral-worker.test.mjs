import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createReferralWorker,
  selectOpportunity,
  referralVerification,
} from "../src/referral-worker.mjs";
const original = "11111111-1111-4111-8111-111111111111",
  opportunity = "22222222-2222-4222-8222-222222222222",
  owner = "33333333-3333-4333-8333-333333333333",
  referral = "44444444-4444-4444-8444-444444444444";
const env = {
  LSQ_API_BASE_URL: "https://provider.example.invalid/v2/",
  LSQ_ACCESS_KEY: "synthetic",
  LSQ_SECRET_KEY: "synthetic",
};
function fixture({ missing = false, lost = false, intercept, sleep, now } = {}) {
  const job = {
    id: "test-job",
    attempts: 1,
    workflow: {},
    payload: {
      fname: "Referral",
      lname: "Example",
      name: "Referral Example",
      phone: "9123456789",
      email: "referral@example.invalid",
      terms: "yes",
      ref_relation: "Friend",
    },
    parent: {
      delivery: "sent",
      otp_required: true,
      otp_verified: true,
      payload: {
        fname: "Parent",
        lname: "Example",
        phone: "9876543210",
        email: "parent@example.invalid",
      },
    },
  };
  let claimed = false,
    lead = null,
    captures = 0;
  const finishes = [],
    logs = [];
  const store = {
    claimReferral: async () => {
      if (claimed) return null;
      claimed = true;
      return structuredClone(job);
    },
    checkpointReferral: async (id, w) => {
      job.workflow = structuredClone(w);
    },
    finishReferral: async (...args) => finishes.push(args),
  };
  const fetcher = async (url, options) => {
    let body;
    const path = url.pathname;
    const override = await intercept?.(url, options);
    if (override) return override;
    if (path.endsWith("RetrieveLeadByPhoneNumber"))
      body =
        url.searchParams.get("phone") === job.parent.payload.phone
          ? [
              {
                ProspectID: original,
                Phone: job.parent.payload.phone,
                EmailAddress: job.parent.payload.email,
              },
            ]
          : lead
            ? [lead]
            : [];
    else if (path.endsWith("Leads.GetById")) body = lead ? [lead] : [];
    else if (path.endsWith("GetOpportunitiesOfLead"))
      body = {
        List: missing
          ? []
          : [{ ProspectId: original, OpportunityId: opportunity }],
        RecordCount: missing ? 0 : 1,
      };
    else if (path.endsWith("GetOpportunityDetails"))
      body = {
        ID: opportunity,
        Fields: [{ SchemaName: "Owner", Value: owner }],
      };
    else if (path.endsWith("Lead.Capture")) {
      captures++;
      const fields = JSON.parse(options.body);
      assert.equal(fields.find((f) => f.Attribute === "OwnerId").Value, owner);
      lead = {
        ProspectID: referral,
        Phone: job.payload.phone,
        FirstName: job.payload.name,
        EmailAddress: job.payload.email,
        OwnerId: owner,
      };
      if (lost) throw Error("network");
      body = { Status: "Success", Message: { RelatedId: referral } };
    } else throw Error("unexpected call");
    return { ok: true, json: async () => body };
  };
  return {
    job,
    finishes,
    logs,
    get captures() {
      return captures;
    },
    run: () => {
      claimed = false;
      return createReferralWorker({
        store,
        env,
        fetcher,
        log: (x) => logs.push(x),
        sleep: sleep || (async () => {}),
        ...(now ? { now } : {}),
      })();
    },
  };
}
test("referral queue waits for opportunity without a capture and verifies owner before marking sent", async () => {
  const waiting = fixture({ missing: true });
  await waiting.run();
  assert.equal(waiting.captures, 0);
  assert.equal(waiting.finishes[0][1], "pending");
  assert.equal(waiting.finishes[0][3], 1);
  const f = fixture();
  await f.run();
  assert.equal(f.captures, 1);
  assert.equal(f.finishes[0][1], "sent");
  assert.equal(f.job.workflow.stage, "completed");
  assert.doesNotMatch(f.logs.join(""), /example.invalid|9876543210|synthetic/);
});
test("lost capture is reconciled by read without sending another capture", async () => {
  const f = fixture({ lost: true });
  await f.run();
  assert.equal(f.job.workflow.stage, "capture_in_flight");
  assert.equal(f.finishes[0][1], "pending");
  f.job.attempts++;
  await f.run();
  assert.equal(f.captures, 1);
  assert.equal(f.finishes[1][1], "sent");
});

test('explicit Capture 429 releases only rejected intent so the queued referral can retry safely',async()=>{
 let captureRequests=0;
 const f=fixture({intercept:async(url)=>{
  if(url.pathname.endsWith('Lead.Capture')&&++captureRequests===1)
   return {ok:false,status:429,headers:{get:()=> '60'}};
 }});
 await f.run();assert.equal(f.job.workflow.stage,'waiting_for_opportunity');
 assert.equal(f.captures,0);assert.equal(f.finishes[0][2],'LSQ_HTTP_429');
 f.job.attempts++;await f.run();
 assert.equal(captureRequests,2);assert.equal(f.captures,1);assert.equal(f.finishes[1][1],'sent');
});

test('saved opportunity ID takes priority over a changed current matching field',()=>{
 const record={ProspectId:original,OpportunityId:opportunity,Course:'old-value'};
 assert.equal(selectOpportunity([record],original,'Course','new-value',opportunity).OpportunityId,opportunity);
 assert.throws(()=>selectOpportunity([record],original,'Course','new-value'),/OPPORTUNITY_MISSING/);
});

test('referral worker binds all workflow IDs and refuses changed original applicant identity',async()=>{
 const good=fixture();good.job.parent.payload._lsq_prospect_id=original;
 await good.run();assert.equal(good.job.workflow.original_id,original);
 assert.equal(good.job.workflow.opportunity_id,opportunity);assert.equal(good.job.workflow.owner_id,owner);
 assert.equal(good.job.workflow.referral_id,referral);
 const changed=fixture();changed.job.parent.payload._lsq_prospect_id=referral;
 await changed.run();assert.equal(changed.captures,0);assert.equal(changed.finishes[0][2],'REFERRAL_IDENTITY_CONFLICT');
});

test('a changed applicant email blocks owner/opportunity processing before Capture',async()=>{
 const f=fixture({intercept:async(url)=>{
  if(url.pathname.endsWith('RetrieveLeadByPhoneNumber'))return {ok:true,json:async()=>[{ProspectID:original,Phone:'9876543210',EmailAddress:'other@example.invalid'}]};
 }});
 await f.run();assert.equal(f.captures,0);assert.equal(f.finishes[0][2],'REFERRAL_IDENTITY_CONFLICT');
});

test('owner correction targets only the verified referral ID and uses the selected opportunity owner',async()=>{
 let corrected=0;
 const f=fixture({intercept:async(url,opts)=>{
  if(url.pathname.endsWith('Leads.GetById'))return {ok:true,json:async()=>[{
    ProspectID:referral,Phone:'9123456789',FirstName:'Referral Example',EmailAddress:'referral@example.invalid',OwnerId:original,
  }]};
  if(url.pathname.endsWith('Lead.Update')){
    corrected++;assert.equal(url.searchParams.get('leadId'),referral);
    assert.deepEqual(JSON.parse(opts.body),[{Attribute:'OwnerId',Value:owner}]);
    return {ok:true,json:async()=>({Status:'Success'})};
  }
 }});
 f.job.parent.payload._lsq_prospect_id=original;
 await f.run();assert.equal(corrected,1);assert.equal(f.captures,1);
 assert.equal(f.finishes[0][1],'sent');assert.equal(f.job.workflow.referral_id,referral);
});
test("latest opportunity selection rejects ties and honors explicit matches", () => {
  const records = [
    {
      ProspectId: original,
      OpportunityId: opportunity,
      PACreatedOn: "2026-12-01T12:00:00Z",
    },
    {
      ProspectId: original,
      OpportunityId: referral,
      PACreatedOn: "2026-12-02T12:00:00Z",
    },
  ];
  assert.equal(selectOpportunity(records, original).OpportunityId, referral);
  assert.equal(
    selectOpportunity(records, original, "OpportunityId", opportunity)
      .OpportunityId,
    opportunity,
  );
  assert.throws(
    () =>
      selectOpportunity(
        [...records, { ...records[1], OpportunityId: owner }],
        original,
      ),
    /NOT_UNIQUE/,
  );
});

test("overlapping opportunity pages are deduplicated before selecting the latest owner", async () => {
  const pages = [];
  const older = { ProspectId: original, OpportunityId: referral, PACreatedOn: "2026-01-01" };
  const newer = { ProspectId: original, OpportunityId: opportunity, PACreatedOn: "2026-12-01" };
  const f = fixture({ intercept: async (url, options) => {
    if (!url.pathname.endsWith("GetOpportunitiesOfLead")) return;
    const body = JSON.parse(options.body);
    assert.equal(body.Columns, undefined, "default system fields must not be shadowed by a custom projection");
    assert.deepEqual(body.Sorting, { ColumnName: "PACreatedOn", Direction: "1" });
    pages.push(body.Paging.PageIndex);
    return { ok: true, json: async () => ({ RecordCount: 2, List: pages.length === 1 ? [older, older] : [older, newer] }) };
  }});
  await f.run();
  assert.deepEqual(pages, [1, 2]);
  assert.equal(f.captures, 1);
  assert.equal(f.finishes[0][1], "sent");
});

test("repeated pages stop safely without capturing a referral", async () => {
  let requests = 0;
  const f = fixture({ intercept: async (url) => {
    if (!url.pathname.endsWith("GetOpportunitiesOfLead")) return;
    requests++;
    return { ok: true, json: async () => ({ RecordCount: 2, List: [{ ProspectId: original, OpportunityId: opportunity }] }) };
  }});
  await f.run();
  assert.equal(requests, 2);
  assert.equal(f.captures, 0);
  assert.equal(f.finishes[0][2], "LSQ_OPPORTUNITY_PAGING_INCOMPLETE");
});

test("429 respects Retry-After, stops further claims and cools down later runs", async () => {
  for (const retryAfter of ["900", "invalid", "Tue, 08 Dec 2026 13:00:00 GMT"]) {
    let time = Date.parse("2026-12-08T12:00:00Z"), claims = 0, calls = 0;
    const finishes = [], sleeps = [];
    const worker = createReferralWorker({
      env, now: () => time, sleep: async ms => { sleeps.push(ms); time += ms; }, log: () => {},
      store: { claimReferral: async () => { claims++; return { ...fixture().job }; },
        checkpointReferral: async () => {}, finishReferral: async (...args) => finishes.push(args) },
      fetcher: async () => { calls++; return { ok: false, status: 429, headers: new Headers({ "retry-after": retryAfter }) }; },
    });
    await worker();
    await worker();
    assert.equal(calls, 1);
    assert.equal(claims, 1);
    assert.equal(finishes[0][1], "pending");
    assert.equal(finishes[0][3], retryAfter === "900" ? 15 : retryAfter === "invalid" ? 1 : 60);
  }
});


test("successive referral provider requests are spaced without changing payloads", async () => {
  let time = 1000;
  const starts = [];
  const f = fixture({ now: () => time, sleep: async ms => { time += ms; },
    intercept: async () => { starts.push(time); } });
  await f.run();
  assert.ok(starts.length > 3);
  for (let i = 1; i < starts.length; i++) assert.ok(starts[i] - starts[i - 1] >= 500);
  assert.equal(f.finishes[0][1], "sent");
});

test("invalid opportunity response logs only shape flags and never captures", async () => {
  const f = fixture({ intercept: async url => url.pathname.endsWith('GetOpportunitiesOfLead')
    ? { ok: true, json: async () => ({RecordCount:1,List:[{ProspectId:original}]}) } : undefined });
  await f.run();
  assert.equal(f.captures,0);
  assert.equal(f.finishes[0][2],'LSQ_OPPORTUNITY_RESPONSE_INVALID');
  const event=JSON.parse(f.logs.find(x=>x.includes('referral_opportunity_invalid')));
  assert.equal(event.id_present,false);
  assert.equal(event.lead_matches,true);
  assert.doesNotMatch(f.logs.join(''),new RegExp(`${original}|example.invalid|synthetic`));
});

test('pending response probe is read-only, bounded and redacted', async () => {
 const logs=[];let probes=0,claims=0;
 const worker=createReferralWorker({env,sleep:async()=>{},log:x=>logs.push(x),
  store:{referralDiagnostic:async()=>({id:'opaque',workflow:{original_id:original}}),claimReferral:async()=>{claims++;return null;}},
  fetcher:async(url, options)=>{probes++;assert.ok(url.pathname.endsWith('GetOpportunitiesOfLead'));assert.equal(JSON.parse(options.body).Columns,undefined);return {ok:true,json:async()=>({RecordCount:1,List:[{ProspectId:original,OpportunityId:opportunity,EmailAddress:'private@example.invalid'}]})};}});
 await worker();await worker();assert.equal(probes,1);assert.equal(claims,2);
 assert.doesNotMatch(logs.join(''),new RegExp(`${original}|${opportunity}|private@example.invalid|synthetic`));
});

test("capture verification accepts provider name splitting but rejects identity mismatches", () => {
  const data = fixture().job.payload;
  const workflow = { referral_id: referral, owner_id: owner };
  const lead = { ProspectID: referral, Phone: "+91" + data.phone, EmailAddress: " REFERRAL@EXAMPLE.INVALID ", FirstName: "Referral", LastName: "Example", OwnerId: owner };
  assert.ok(Object.values(referralVerification(lead, data, workflow)).every(Boolean));
  for (const [key, value, flag] of [["ProspectID", original, "id_matches"], ["Phone", "9999999999", "phone_matches"], ["EmailAddress", "other@example.invalid", "email_matches"], ["FirstName", "Other", "name_matches"], ["OwnerId", original, "owner_matches"]])
    assert.equal(referralVerification({ ...lead, [key]: value }, data, workflow)[flag], false);
});

test("captured review reconciliation makes only provider reads and marks sent only when all checks pass", async () => {
  for (const mismatch of [false, true]) {
    const job = { id: "opaque-captured", payload: fixture().job.payload, workflow: { stage: "capture_confirmed", referral_id: referral, opportunity_id: opportunity, owner_id: owner } };
    let marked = 0;
    const calls = [], logs = [];
    const worker = createReferralWorker({ env, sleep: async () => {}, log: x => logs.push(x),
      store: { capturedReferral: async () => job, reconcileCapturedReferral: async () => { marked++; }, claimReferral: async () => null },
      fetcher: async (url, options) => {
        calls.push(url.pathname);
        assert.equal(options.method, "GET");
        if (url.pathname.endsWith("Leads.GetById")) return { ok: true, json: async () => [{ ProspectID: referral, Phone: job.payload.phone, EmailAddress: mismatch ? "other@example.invalid" : job.payload.email, FirstName: "Referral", LastName: "Example", OwnerId: owner }] };
        assert.ok(url.pathname.endsWith("GetOpportunityDetails"));
        return { ok: true, json: async () => ({ ID: opportunity, Fields: [{ SchemaName: "Owner", Value: owner }] }) };
      } });
    await worker(); await worker();
    assert.equal(marked, mismatch ? 0 : 1);
    assert.equal(calls.length, 2);
    assert.doesNotMatch(logs.join(""), /example.invalid|9123456789|synthetic/);
  }
});

test('reconciliation rejects a changed database checkpoint rather than marking success', async () => {
 const {createStore}=await import('../src/supabase.mjs');let calls=0;
 const store=createStore({url:'https://storage.example.invalid',key:'synthetic',fetcher:async(url,options)=>{
  calls++;assert.equal(options.method,'PATCH');assert.equal(url.searchParams.get('delivery'),'eq.review');
  assert.equal(url.searchParams.get('workflow->>referral_id'),'eq.'+referral);
  assert.equal(url.searchParams.get('workflow->>stage'),'eq.capture_confirmed');
  const body=JSON.parse(options.body);assert.equal(body.delivery,'sent');assert.equal(body.payload,undefined);assert.equal(body.attempts,undefined);
  return {ok:true,status:200,json:async()=>[]};}});
 await assert.rejects(()=>store.reconcileCapturedReferral({id:'opaque',workflow:{referral_id:referral,owner_id:owner,opportunity_id:opportunity}}),/REFERRAL_CHECKPOINT_FAILED/);
 assert.equal(calls,1);
});
