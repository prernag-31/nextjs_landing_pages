// Blocked email domains/addresses
const BLOCKED_EMAILS = ["test@test.com", "test@jaro.com"];

// Blocked specific names (exact match, case-insensitive)
// ✏️ ADD any name you want to block here
const BLOCKED_NAMES = [
  "testuser",
  "uservalid",
  // Random/garbage names
  "asdfghjm",
  "hjfhfjf",
  "hjgh hjgh",
  "dgdgd",
  "ekdkd",
  "aga",
  "hbcwhwi",
  "gfj",
  "ljdeaj",
  "jhasg",
  "hghjfhjt",
  "hfbdehf",
  "ejnvjernj",
  "fjnjwern",
  "avssfb",
  "ddd",
  "dfbnm",
  "hjhhh",
  // Repeated/pattern-based
  "asdfghj",
  "abhdh",
  // Bot strings
  "insiijcyvuesyvlnpea",
  "gszzkablharyhrla",
  "lmenmssmorr jnenjfpwknkqp",
];

// Detect garbage/random names using entropy + pattern checks
function isGarbageName(name) {
  const val = name.trim().toLowerCase();

  // Must be at least 2 chars
  if (val.length < 2) return true;

  // No special chars or digits
  if (/[^a-z\s'-]/.test(val)) return true;

  // Block all-same-char or very short repeated patterns (e.g. "ddd", "aga")
  if (/^(.)\1+$/.test(val.replace(/\s/g, ""))) return true;

  // Block keyboard-walk patterns (consecutive alphabet runs of 4+)
  if (/[a-z]{4,}/.test(val)) {
    const alpha = val.replace(/[^a-z]/g, "");
    // Check if it looks like random consonant clusters (no vowels in long stretches)
    const vowels = (alpha.match(/[aeiou]/g) || []).length;
    const ratio = vowels / alpha.length;
    // Real names have at least ~20% vowels
    if (alpha.length >= 4 && ratio < 0.2) return true;
  }

  // Block strings that are all uppercase and look random (e.g. JHASG, DFBNM)
  if (/^[A-Z]{3,}$/.test(name.trim()) && !/^[A-Z][a-z]/.test(name.trim())) {
    const upper = name.trim();
    const vowels = (upper.match(/[AEIOU]/g) || []).length;
    if (upper.length >= 3 && vowels / upper.length < 0.2) return true;
  }

  // Block bot-like alphanumeric strings (mixed case random)
  if (/[A-Z]/.test(name) && /[a-z]/.test(name) && name.trim().length > 8) {
    const vowels = (name.match(/[aeiouAEIOU]/g) || []).length;
    if (vowels / name.trim().length < 0.15) return true;
  }

  return false;
}

function validateName(value, fieldLabel) {
  const val = value.trim();
  if (val === "") return `${fieldLabel} is required.`;
  if (val.length < 2) return `${fieldLabel} must be greater than 4 characters.`;
  if (/[^a-zA-Z\s'-]/.test(val))
    return `${fieldLabel} must contain only letters.`;
  if (BLOCKED_NAMES.includes(val.toLowerCase()))
    return `Please enter a valid ${fieldLabel.toLowerCase()}.`;
  if (isGarbageName(val))
    return `Please enter a valid ${fieldLabel.toLowerCase()}.`;
  return null;
}

function validateEmail(value) {
  const val = value.trim();
  if (val === "") return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(val))
    return "Enter a valid email address.";
  if (BLOCKED_EMAILS.includes(val.toLowerCase()))
    return "Please enter a valid email address.";
  return null;
}

function validateMobile(value) {
  const val = value.trim();
  if (val === "") return "Mobile number is required.";
  if (!/^\d+$/.test(val)) return "Mobile number must contain only digits.";
  if (val.length !== 10) return "Enter a valid mobile number.";
  if (!/^[6-9]/.test(val)) return "Please add your Valid Mobile Number.";
  return null;
}

export { validateName, validateEmail, validateMobile };
