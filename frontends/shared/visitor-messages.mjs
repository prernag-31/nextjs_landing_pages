// Presentation only: no status, payload, request ID, validation or retry rules change.
export const visitorMessages=Object.freeze({
  unavailable:'This form is temporarily unavailable. Please try again later.',
  preparing:'Please wait a moment while the form gets ready.',
  uncertain:"We couldn't confirm your request. Please contact us for help.",
  saved:'Thank you. Your details have been saved.',
});
export function visitorMessage(value,fallback=visitorMessages.uncertain){
  if(typeof value!=='string'||!value.trim())return fallback;
  const original=value.trim();
  const text=original.replace(/\s*Reference(?:\s+ID)?\s*:\s*[a-f0-9-]{20,}/gi,'').trim();
  if(/(?:details|profile).*(?:already been saved|have been saved|saved;)|^Details saved/i.test(text))return visitorMessages.saved;
  if(/session.*expired|form.*session|\bCSRF\b|^Forbidden\b|^Unauthorized\b/i.test(text))return 'Please refresh this page and try again.';
  if(/(?:OTP|code).*(?:expired|invalid)|(?:expired|invalid).*(?:OTP|code)/i.test(text))return 'That code is invalid or has expired. Please check it or request a new code.';
  if(/(?:Phone|mobile) verification required/i.test(text))return 'Please verify your mobile number first.';
  if(/completed enquiry required|complete the enquiry first|submit the enquiry first/i.test(text))return 'Please submit the enquiry form first.';
  if(/follow-up expired|profile completion.*expired/i.test(text))return 'The time to complete these details has ended.';
  if(/too many requests|rate.limit/i.test(text))return 'Please wait a moment before trying again.';
  if(/not configured|configuration|administrator|setup is pending/i.test(text))return visitorMessages.unavailable;
  if(/service.*(?:waking|starting)|forms could not initialize/i.test(text))return visitorMessages.preparing;
  if(/status could not be confirmed|submission is not complete|delivery|processing or needs review|already in progress/i.test(text))return visitorMessages.uncertain;
  if(/\b(?:backend|provider|api|database|schema|password|reference|uuid)\b|\b(?:CRM|POSTGRES|ECONN)_[A-Z_]+|https?:\/\/|[<>{}]|\b[a-f0-9]{8}-[a-f0-9-]{27}\b|Error:|TypeError|fetch|timeout|aborted/i.test(text))return fallback;
  if(text.length>240)return fallback;
  if(/^(?:Please|Enter|Choose|Select|Accept|Use|Wait|Thank you|Thanks|Your details|Your referral|An OTP|OTP sent|Code sent|Unable to save)\b/i.test(text))return text;
  return fallback;
}
