export type CardNetwork =
  | "American Express"
  | "Diners Club"
  | "MasterCard"
  | "Visa"
  | "Your Bank";

export interface CardFormValues {
  name: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
}

export interface CardFormErrors {
  name?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
}

export interface CardFormValidation {
  errors: CardFormErrors;
  isValid: boolean;
}

/** Strips spaces and hyphens from a card number. */
export const sanitizeCardNumber = (input: string): string =>
  input.replace(/[\s-]/g, "");

/**
 * Standard Luhn mod-10 checksum.
 * Accepts spaces/hyphens as separators; rejects non-digit input and
 * numbers shorter than 12 digits.
 */
export const isValidLuhn = (cardNumber: string): boolean => {
  const digits = sanitizeCardNumber(cardNumber);
  if (!/^\d+$/.test(digits) || digits.length < 12) {
    return false;
  }
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let value = digits.charCodeAt(i) - 48;
    if (double) {
      value *= 2;
      if (value > 9) {
        value -= 9;
      }
    }
    sum += value;
    double = !double;
  }
  return sum % 10 === 0;
};

const cardNetworkPatterns: ReadonlyArray<readonly [CardNetwork, RegExp]> = [
  ["American Express", /^3[47]\d{13}$/],
  ["Diners Club", /^3(?:0[0-5]|[689]\d)\d{11}$/],
  [
    "MasterCard",
    /^(?:5[1-5]\d{14}|2(?:22[1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)\d{12})$/,
  ],
  ["Visa", /^4(?:\d{12}|\d{15}|\d{18})$/],
];

/**
 * Detects the card network from a complete (possibly formatted) card
 * number using Issuer Identification Number (IIN) rules.
 */
export const checkIIN = (cardNumber = ""): CardNetwork => {
  const digits = sanitizeCardNumber(cardNumber);
  const match = cardNetworkPatterns.find(([, pattern]) =>
    pattern.test(digits)
  );
  return match ? match[0] : "Your Bank";
};

/**
 * True when `prefix` (as typed so far, 1-4 chars) could still grow into a
 * number inside the inclusive numeric range [low, high] of `width` digits.
 */
const couldBeInRange = (
  prefix: string,
  low: number,
  high: number,
  width = 4
): boolean => {
  if (prefix.length === 0 || prefix.length > width) {
    return false;
  }
  const scale = 10 ** (width - prefix.length);
  const start = Number(prefix) * scale;
  const end = start + scale - 1;
  return start <= high && end >= low;
};

/**
 * Prefix detection while the user is still typing: guesses the network from
 * the digits entered so far (Visa `4...`, MasterCard `51-55` and
 * `2221-2720`, American Express `34`/`37`, Diners Club `300-305`/`36`/`38-39`).
 */
export const preCheckIIN = (cardNumber = ""): CardNetwork => {
  const digits = sanitizeCardNumber(cardNumber);
  if (digits.startsWith("4")) {
    return "Visa";
  }
  if (/^3[47]/.test(digits)) {
    return "American Express";
  }
  if (/^3(?:0[0-5]|[689])/.test(digits)) {
    return "Diners Club";
  }
  if (/^5[1-5]/.test(digits)) {
    return "MasterCard";
  }
  if (digits.startsWith("2") && couldBeInRange(digits, 2221, 2720)) {
    return "MasterCard";
  }
  return "Your Bank";
};

/**
 * Network detection that combines prefix guessing (while typing) with full
 * IIN detection (once the number is long enough to match a pattern).
 */
export const checkNetwork = (cardNumber: string): CardNetwork =>
  cardNumber.length > 1 && cardNumber.length < 10
    ? preCheckIIN(cardNumber)
    : checkIIN(cardNumber);

/** Lowercase single-word CSS class for a network (used by the card styles). */
export const networkToClass = (network: CardNetwork): string =>
  network.toLowerCase().split(" ", 1)[0];

/**
 * Controlled `MM/YY` masking: keeps only digits, caps at 4 digits and
 * inserts the `/` separator automatically.
 */
export const formatExpiry = (input: string): string => {
  const digits = input.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

/**
 * Controlled card-number masking: keeps only digits (grouped in blocks of
 * four for readability) and caps the input at 19 digits (the longest
 * supported Visa length).
 */
export const formatCardNumber = (input: string): string => {
  const digits = input.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
};

/**
 * Validates an `MM/YY` expiry: month must be `01-12` and the card must not
 * be expired relative to `now` (defaults to the current date). A card is
 * considered valid through the end of its expiry month.
 */
export const isValidExpiry = (expiry: string, now: Date = new Date()): boolean => {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!match) {
    return false;
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return false;
  }
  const expiryEnd = new Date(year, month, 1); // first day after the expiry month
  const current = new Date(now.getFullYear(), now.getMonth(), 1);
  return expiryEnd > current;
};

/**
 * Validates the CVV: 4 digits for American Express, 3 digits for every
 * other network. Digits only.
 */
export const isValidCvv = (cvv: string, network: CardNetwork): boolean => {
  const expectedLength = network === "American Express" ? 4 : 3;
  return new RegExp(`^\\d{${expectedLength}}$`).test(cvv);
};

/**
 * Full form validation used to gate the Pay button and to render accessible
 * per-field error messages.
 */
export const validateCardForm = (
  values: CardFormValues,
  now: Date = new Date()
): CardFormValidation => {
  const errors: CardFormErrors = {};

  const name = values.name.trim();
  if (name.length < 5 || name.length > 56) {
    errors.name =
      "Cardholder's name must be between 5 and 56 characters.";
  }

  const network = checkIIN(values.cardNumber);
  if (!isValidLuhn(values.cardNumber)) {
    errors.cardNumber = "Card number is not a valid card number.";
  } else if (network === "Your Bank") {
    errors.cardNumber = "We do not support this card network.";
  }

  if (!isValidExpiry(values.expiry, now)) {
    errors.expiry = "Expiration date must be a valid future MM/YY.";
  }

  if (!isValidCvv(values.cvv, network)) {
    errors.cvv =
      network === "American Express"
        ? "CVV must be the 4 digits on the front of your card."
        : "CVV must be the 3 digits on the back of your card.";
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
};
