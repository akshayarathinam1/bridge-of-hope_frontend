/**
 * Keystroke filters for the public forms: each strips characters a field must not hold,
 * so a name can't take digits and a phone or amount can't take letters.
 */

/** Names: letters (any language), spaces, and . ' - as in "Dr. Anne-Marie D'Souza". */
export function lettersOnly(value: string): string {
  return value.replace(/[^\p{L}\p{M}\s.'-]/gu, "").replace(/\s{2,}/g, " ");
}

/** Phone numbers: digits, with one optional leading + for the country code. At most 13 digits. */
export function phoneOnly(value: string): string {
  const plus = value.trimStart().startsWith("+") ? "+" : "";
  return plus + value.replace(/\D/g, "").slice(0, 13);
}

/** Whole numbers such as donation amounts: digits only. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Matches what the backend accepts: 10 to 13 digits, optional leading +. */
export const PHONE_PATTERN = "\\+?[0-9]{10,13}";
export const PHONE_TITLE = "Enter 10 to 13 digits, optionally starting with +";
