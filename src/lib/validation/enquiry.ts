/**
 * Enquiry validation shared by the form today and by a server endpoint later.
 * The local preview validates and shows the request; it never sends it.
 */

export type EnquiryType = 'demo' | 'question';

export interface EnquiryInput {
  type: EnquiryType;
  /** A public solution slug, or GENERAL_INTEREST. */
  solution: string;
  organisation: string;
  email: string;
  message: string;
}

export type EnquiryField = keyof EnquiryInput;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const GENERAL_INTEREST = 'general';

export const LIMITS = {
  organisation: 120,
  email: 254,
  message: 2000,
} as const;

// Deliberately simple: something@something.tld, no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[a-z]{2,}$/i;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function emptyEnquiry(
  type: EnquiryType = 'question',
  solution = GENERAL_INTEREST,
): EnquiryInput {
  return { type, solution, organisation: '', email: '', message: '' };
}

/** Checks one field. Returns an error message, or undefined when it is valid. */
export function validateField(
  field: EnquiryField,
  input: EnquiryInput,
  allowedSolutions: readonly string[],
): string | undefined {
  const value = input[field].trim();
  switch (field) {
    case 'type':
      return value === 'demo' || value === 'question'
        ? undefined
        : 'Choose what you would like to do.';
    case 'solution':
      return value === GENERAL_INTEREST || allowedSolutions.includes(value)
        ? undefined
        : 'Choose a solution from the list, or “General enquiry”.';
    case 'organisation':
      if (!value) return 'Enter the name of your organisation.';
      if (value.length > LIMITS.organisation)
        return `Keep the organisation name to ${LIMITS.organisation.toLocaleString('en-GB')} characters or fewer.`;
      return undefined;
    case 'email':
      if (!value) return 'Enter your work email address.';
      if (value.length > LIMITS.email || !isValidEmail(value))
        return 'Enter an email address in the format name@company.com.';
      return undefined;
    case 'message':
      if (!value) return 'Tell us briefly what you would like to discuss.';
      if (value.length > LIMITS.message)
        return `Keep the message to ${LIMITS.message.toLocaleString('en-GB')} characters or fewer.`;
      return undefined;
  }
}

const FIELD_ORDER: EnquiryField[] = ['type', 'solution', 'organisation', 'email', 'message'];

export function validateEnquiry(
  input: EnquiryInput,
  allowedSolutions: readonly string[],
): { ok: boolean; errors: EnquiryErrors; value: EnquiryInput } {
  const errors: EnquiryErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, input, allowedSolutions);
    if (message) errors[field] = message;
  }
  const value: EnquiryInput = {
    type: input.type,
    solution: input.solution.trim(),
    organisation: input.organisation.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
  };
  return { ok: Object.keys(errors).length === 0, errors, value };
}

export { FIELD_ORDER };
