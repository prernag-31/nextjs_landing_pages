import { test } from "node:test";
import assert from "node:assert/strict";
import { profileTimerState, profileConfirmation } from "../../shared/profile-timer.mjs";
test("profile timer distinguishes waiting, active, expired and saved without changing workflow", () => {
  const active = { submitted: true, ready: true, completed: false, seconds: 57 };
  assert.equal(profileTimerState(active).label, "00:57");
  assert.equal(profileTimerState({ ...active, seconds: 60 }).label, "01:00");
  assert.equal(profileTimerState({ ...active, seconds: 0 }).state, "expired");
  assert.equal(profileTimerState({ ...active, ready: false }).state, "waiting");
  assert.equal(profileTimerState({ ...active, submitted: false }).state, "waiting");
  assert.equal(profileTimerState({ ...active, seconds: 0, completed: true }).state, "saved");
});
test('saved profile distinguishes confirmed sharing from processing or delayed delivery',()=>{
  assert.match(profileConfirmation('confirmed'),/saved and shared/);
  assert.match(profileConfirmation('processing'),/confirming/);
  assert.match(profileConfirmation('saved'),/taking longer/);
  assert.doesNotMatch(profileConfirmation('saved'),/LSQ|reference|review|database/i);
  assert.match(profileTimerState({completed:true,delivery:'saved'}).detail,/taking longer/);
});
