// Accept /v2/ plus the legacy /v2/LeadManagement.svc base without changing env values.
const endpoints = new Set([
  "Lead.Capture",
  "Lead.Update",
  "Leads.GetById",
  "RetrieveLeadByPhoneNumber",
  "GetOpportunitiesOfLead",
  "GetOpportunityDetails",
]);
export function lsqUrl(base, endpoint, params = {}) {
  const url = new URL(base);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !endpoints.has(endpoint)
  )
    throw Error("CONFIGURATION_REQUIRED");
  const path = url.pathname.replace(/\/$/, "");
  if (!["/v2", "/v2/LeadManagement.svc"].includes(path))
    throw Error("CONFIGURATION_REQUIRED");
  url.pathname = "/v2/" + (endpoint.startsWith('GetOpportunit') ? 'OpportunityManagement.svc/' : 'LeadManagement.svc/') + endpoint;
  for (const [key, value] of Object.entries(params))
    url.searchParams.set(key, value);
  return url;
}
