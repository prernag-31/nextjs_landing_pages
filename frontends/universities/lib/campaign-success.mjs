const storageKey = "mba_campaign_success_v1";
// Fail closed when durable storage/locking is unavailable; never replay a lead POST.
export async function emitCampaignSuccess(event, browser) {
  if (!event || event.event !== "mba_campaign_success" ||
      !/^[a-f0-9]{64}$/.test(event.event_id || "")) return false;
  try {
    if (!browser.navigator?.locks?.request) return false;
    return await browser.navigator.locks.request(storageKey, () => {
      const now = Date.now();
      const saved = JSON.parse(browser.localStorage.getItem(storageKey) || "{}");
      if (saved[event.event_id]) return false;
      const recent = Object.entries(saved).filter(([, time]) => time > now - 86400000).slice(-99);
      const next = Object.fromEntries([...recent, [event.event_id, now]]);
      browser.localStorage.setItem(storageKey, JSON.stringify(next));
      browser.dataLayer = browser.dataLayer || [];
      browser.dataLayer.push(event);
      return true;
    });
  } catch {
    return false;
  }
}
