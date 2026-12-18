/**
 * Cleans a typed phone number. Ten digits get +91 added (India); a number
 * typed with a country code (+44..., 0044...) is kept. Returns null if it
 * doesn't look like a phone number.
 */
export function normalizePhone(input: string, defaultCountryCode = "91"): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const hasPlus = raw.startsWith("+");
  let digits = raw.replace(/\D/g, "");

  if (hasPlus) {
    // already has a country code
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = defaultCountryCode + digits.slice(1);
  } else if (digits.length === 10) {
    digits = defaultCountryCode + digits;
  } else if (digits.length === 12 && digits.startsWith(defaultCountryCode)) {
    // 91XXXXXXXXXX typed without the plus
  } else {
    return null;
  }
  if (digits.length < 8 || digits.length > 15) return null;
  return "+" + digits;
}

/** A wa.me link that opens WhatsApp with the message typed in, ready to send. */
export function whatsappLink(phone: string, message: string): string | null {
  const normalized = normalizePhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized.slice(1)}?text=${encodeURIComponent(message)}`;
}
