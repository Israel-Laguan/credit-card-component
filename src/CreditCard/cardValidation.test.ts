import { describe, expect, it } from "vitest";
import {
  checkIIN,
  checkNetwork,
  formatCardNumber,
  formatExpiry,
  isValidCvv,
  isValidExpiry,
  isValidLuhn,
  networkToClass,
  preCheckIIN,
  sanitizeCardNumber,
  validateCardForm,
  type CardNetwork,
} from "./cardValidation";

describe("sanitizeCardNumber", () => {
  it.each([
    ["4512 3456 7890 1234", "4512345678901234"],
    ["4512-3456-7890-1234", "4512345678901234"],
    ["4512 3456-7890 1234", "4512345678901234"],
    ["4512345678901234", "4512345678901234"],
    ["", ""],
  ])("strips spaces and hyphens from %j", (input, expected) => {
    expect(sanitizeCardNumber(input)).toBe(expected);
  });
});

describe("checkIIN", () => {
  const tests: Array<[string, CardNetwork]> = [
    // Original challenge test cases.
    ["341234567890123", "American Express"],
    ["371234567890123", "American Express"],
    ["38123456789012", "Diners Club"],
    ["5112345678901245", "MasterCard"],
    ["5212345678901245", "MasterCard"],
    ["5312345678901245", "MasterCard"],
    ["5412345678901245", "MasterCard"],
    ["5512345678901245", "MasterCard"],
    ["4512345678901", "Visa"],
    ["4512345678901345", "Visa"],
    ["4512345678901345345", "Visa"],
    // Diners Club 300-305, 36, 38-39 (14 digits).
    ["30012345678901", "Diners Club"],
    ["30112345678901", "Diners Club"],
    ["30512345678901", "Diners Club"],
    ["36123456789012", "Diners Club"],
    ["39123456789012", "Diners Club"],
    // MasterCard 2221-2720 (16 digits).
    ["2221000000000000", "MasterCard"],
    ["2229999999999999", "MasterCard"],
    ["2321345678901234", "MasterCard"],
    ["2699999999999999", "MasterCard"],
    ["2719999999999999", "MasterCard"],
    ["2720000000000000", "MasterCard"],
    // Formatted inputs with spaces/hyphens.
    ["3712 3456 7890 123", "American Express"],
    ["3712-3456-7890-123", "American Express"],
    ["5112 3456 7890 1245", "MasterCard"],
    ["5112-3456-7890-1245", "MasterCard"],
    ["2221 0000 0000 0000", "MasterCard"],
    ["4512 3456 7890 1234", "Visa"],
    ["4512-3456-7890-1234", "Visa"],
    // Unknown or short prefixes.
    ["", "Your Bank"],
    ["1234567890123", "Your Bank"],
    ["2220000000000000", "Your Bank"],
    ["2721000000000000", "Your Bank"],
    ["2800000000000000", "Your Bank"],
    ["451234567890", "Your Bank"],
    ["9999999999999999", "Your Bank"],
  ];

  it.each(tests)("detects %s as %s", (cardNumber, expected) => {
    expect(checkIIN(cardNumber)).toBe(expected);
  });
});

describe("preCheckIIN", () => {
  const tests: Array<[string, CardNetwork]> = [
    ["4", "Visa"],
    ["45", "Visa"],
    ["34", "American Express"],
    ["37", "American Express"],
    ["36", "Diners Club"],
    ["38", "Diners Club"],
    ["39", "Diners Club"],
    ["300", "Diners Club"],
    ["305", "Diners Club"],
    ["51", "MasterCard"],
    ["55", "MasterCard"],
    ["2221", "MasterCard"],
    ["2720", "MasterCard"],
    ["222", "MasterCard"],
    ["22", "MasterCard"],
    ["2", "MasterCard"],
    ["", "Your Bank"],
    ["3", "Your Bank"],
    ["21", "Your Bank"],
    ["28", "Your Bank"],
    ["6", "Your Bank"],
  ];

  it.each(tests)("guesses %s as %s while typing", (cardNumber, expected) => {
    expect(preCheckIIN(cardNumber)).toBe(expected);
  });
});

describe("checkNetwork", () => {
  it("uses prefix detection while typing", () => {
    expect(checkNetwork("4512")).toBe("Visa");
    expect(checkNetwork("51")).toBe("MasterCard");
  });

  it("uses full IIN detection for longer numbers", () => {
    expect(checkNetwork("4512345678901234")).toBe("Visa");
    expect(checkNetwork("378282246310005")).toBe("American Express");
  });

  it("falls back to Your Bank", () => {
    expect(checkNetwork("")).toBe("Your Bank");
    expect(checkNetwork("9111111111111111")).toBe("Your Bank");
  });
});

describe("networkToClass", () => {
  it.each([
    ["American Express", "american"],
    ["Diners Club", "diners"],
    ["MasterCard", "mastercard"],
    ["Visa", "visa"],
    ["Your Bank", "your"],
  ] as Array<[CardNetwork, string]>
)("maps %s to %s", (network, expected) => {
    expect(networkToClass(network)).toBe(expected);
  });
});

describe("isValidLuhn", () => {
  const validNumbers = [
    "4111111111111111", // Visa
    "4532015112830366", // Visa
    "5555555555554444", // MasterCard
    "2223003122003222", // MasterCard 2221-2720 range
    "378282246310005", // American Express
    "371449635398431", // American Express
    "38520000000003", // Diners Club
    "30569689112348", // Diners Club 300-305 range
  ];

  it.each(validNumbers)("accepts valid number %s", (cardNumber) => {
    expect(isValidLuhn(cardNumber)).toBe(true);
  });

  it("accepts formatted numbers", () => {
    expect(isValidLuhn("4111 1111 1111 1111")).toBe(true);
    expect(isValidLuhn("4111-1111-1111-1111")).toBe(true);
  });

  it("rejects a single-digit mutation", () => {
    expect(isValidLuhn("4111111111111112")).toBe(false);
    expect(isValidLuhn("5555555555554445")).toBe(false);
  });

  it("rejects an adjacent digit transposition", () => {
    expect(isValidLuhn("5432015112830366")).toBe(false);
  });

  it("rejects non-digit input", () => {
    expect(isValidLuhn("4111 1111 1111 111a")).toBe(false);
    expect(isValidLuhn("abcd efgh ijkl mnop")).toBe(false);
    expect(isValidLuhn("4111.1111.1111.1111")).toBe(false);
  });

  it("rejects short and empty strings", () => {
    expect(isValidLuhn("")).toBe(false);
    expect(isValidLuhn("41")).toBe(false);
    expect(isValidLuhn("41111111111")).toBe(false); // 11 digits
  });
});

describe("formatCardNumber", () => {
  it("groups digits in blocks of four", () => {
    expect(formatCardNumber("4512345678901234")).toBe("4512 3456 7890 1234");
  });

  it("strips non-digits", () => {
    expect(formatCardNumber("45a1b2")).toBe("4512");
  });

  it("caps at 19 digits", () => {
    expect(formatCardNumber("4512345678901234567890")).toBe(
      "4512 3456 7890 1234 567"
    );
  });
});

describe("formatExpiry", () => {
  it("inserts the MM/YY separator", () => {
    expect(formatExpiry("12")).toBe("12");
    expect(formatExpiry("1225")).toBe("12/25");
  });

  it("caps at 4 digits", () => {
    expect(formatExpiry("12255")).toBe("12/25");
  });

  it("strips non-digits", () => {
    expect(formatExpiry("ab12c34")).toBe("12/34");
  });
});

describe("isValidExpiry", () => {
  const now = new Date(2026, 0, 15); // January 2026

  it.each([
    ["12/27", true],
    ["02/26", true],
    ["01/26", true], // valid through the end of the current month
  ])("accepts %s", (expiry, expected) => {
    expect(isValidExpiry(expiry, now)).toBe(expected);
  });

  it.each([
    ["12/25", false],
    ["01/25", false],
    ["11/25", false],
  ])("rejects past month %s", (expiry, expected) => {
    expect(isValidExpiry(expiry, now)).toBe(expected);
  });

  it.each([
    ["00/26", false],
    ["13/26", false],
    ["00/25", false],
  ])("rejects invalid month %s", (expiry, expected) => {
    expect(isValidExpiry(expiry, now)).toBe(expected);
  });

  it.each(["", "1/26", "0126", "01/2026", "ab/cd", "1225"])(
    "rejects malformed input %j",
    (expiry) => {
      expect(isValidExpiry(expiry, now)).toBe(false);
    }
  );

  it("defaults to the current date", () => {
    const thisYear = String(new Date().getFullYear() + 5).slice(-2);
    expect(isValidExpiry(`12/${thisYear}`)).toBe(true);
  });
});

describe("isValidCvv", () => {
  it("accepts 3 digits for non-Amex networks", () => {
    expect(isValidCvv("123", "Visa")).toBe(true);
    expect(isValidCvv("123", "MasterCard")).toBe(true);
    expect(isValidCvv("123", "Diners Club")).toBe(true);
    expect(isValidCvv("123", "Your Bank")).toBe(true);
  });

  it("requires 4 digits for American Express", () => {
    expect(isValidCvv("1234", "American Express")).toBe(true);
    expect(isValidCvv("123", "American Express")).toBe(false);
    expect(isValidCvv("12345", "American Express")).toBe(false);
  });

  it("rejects wrong lengths and non-digits", () => {
    expect(isValidCvv("12", "Visa")).toBe(false);
    expect(isValidCvv("1234", "Visa")).toBe(false);
    expect(isValidCvv("", "Visa")).toBe(false);
    expect(isValidCvv("abc", "Visa")).toBe(false);
    expect(isValidCvv("12a", "Visa")).toBe(false);
  });
});

describe("validateCardForm", () => {
  const now = new Date(2026, 0, 15); // January 2026

  const validValues = {
    name: "Israel Laguan",
    cardNumber: "4532 0151 1283 0366", // Luhn-valid Visa
    expiry: "12/27",
    cvv: "123",
  };

  it("accepts a fully valid form", () => {
    const result = validateCardForm(validValues, now);
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("rejects an empty form with one error per field", () => {
    const result = validateCardForm(
      { name: "", cardNumber: "", expiry: "", cvv: "" },
      now
    );
    expect(result.isValid).toBe(false);
    expect(Object.keys(result.errors).sort()).toEqual([
      "cardNumber",
      "cvv",
      "expiry",
      "name",
    ]);
  });

  it("rejects a name that is too short or too long", () => {
    expect(
      validateCardForm({ ...validValues, name: "abc" }, now).errors.name
    ).toBeDefined();
    expect(
      validateCardForm({ ...validValues, name: "a".repeat(57) }, now).errors
        .name
    ).toBeDefined();
    expect(
      validateCardForm({ ...validValues, name: "a".repeat(56) }, now).errors
        .name
    ).toBeUndefined();
  });

  it("rejects a card number that fails the Luhn check", () => {
    const result = validateCardForm(
      { ...validValues, cardNumber: "4532 0151 1283 0367" },
      now
    );
    expect(result.isValid).toBe(false);
    expect(result.errors.cardNumber).toBeDefined();
  });

  it("rejects a Luhn-valid number from an unsupported network", () => {
    const result = validateCardForm(
      { ...validValues, cardNumber: "9999 9999 9999 9995" },
      now
    );
    expect(result.isValid).toBe(false);
    expect(result.errors.cardNumber).toBeDefined();
  });

  it("rejects an expired or malformed expiry", () => {
    expect(
      validateCardForm({ ...validValues, expiry: "12/25" }, now).errors.expiry
    ).toBeDefined();
    expect(
      validateCardForm({ ...validValues, expiry: "13/27" }, now).errors.expiry
    ).toBeDefined();
  });

  it("rejects a CVV with the wrong length for the network", () => {
    expect(
      validateCardForm({ ...validValues, cvv: "1234" }, now).errors.cvv
    ).toBeDefined(); // Visa expects 3 digits
  });

  it("requires a 4-digit CVV for American Express", () => {
    const amex = { ...validValues, cardNumber: "378282246310005" };
    expect(validateCardForm({ ...amex, cvv: "123" }, now).errors.cvv).toBeDefined();
    expect(validateCardForm({ ...amex, cvv: "1234" }, now).errors.cvv).toBeUndefined();
  });
});
