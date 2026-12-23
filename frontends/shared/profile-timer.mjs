export function profileConfirmation(delivery) {
  if(delivery==='confirmed')return 'Your details are saved and shared with our counselling team.';
  if(delivery==='processing')return 'Your details are saved. We are confirming they have reached our counselling team.';
  return 'Your details are saved. Sharing them with our counselling team is taking longer than expected.';
}
export function profileTimerState({ submitted, ready, completed, seconds, delivery }) {
  if (completed) return { state: "saved", title: "Details saved", detail: profileConfirmation(delivery), label: "✓" };
  if (!submitted) return { state: "waiting", title: "Submit an enquiry first", detail: "Complete the main form to continue.", label: "—" };
  if (!ready) return { state: "waiting", title: "Preparing timer", detail: "Checking your profile window…", label: "—" };
  if (seconds <= 0) return { state: "expired", title: "Time's up!", detail: "You are not able to fill the form now.", label: "⏱" };
  const remaining = Math.min(60, Math.ceil(seconds));
  return { state: "active", title: "Time remaining", detail: "Submit before time runs out", label: `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}` };
}
