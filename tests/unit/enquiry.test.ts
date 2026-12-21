import { describe, expect, it } from 'vitest';
import {
  GENERAL_INTEREST,
  LIMITS,
  emptyEnquiry,
  isValidEmail,
  validateEnquiry,
  validateField,
  type EnquiryInput,
} from '@/lib/validation/enquiry';

const publicSlugs = ['policy-finder', 'call-routing'];
const complete: EnquiryInput = {
  type: 'demo',
  solution: 'policy-finder',
  organisation: 'Example Retail Ltd',
  email: 'jane@example.com',
  message: 'We would like to see this on our own handbook.',
};

describe('validateEnquiry', () => {
  it('reports each missing required field', () => {
    const result = validateEnquiry(emptyEnquiry(), publicSlugs);
    expect(result.ok).toBe(false);
    expect(Object.keys(result.errors)).toEqual(['organisation', 'email', 'message']);
  });

  it('accepts a complete request and trims what was typed', () => {
    const result = validateEnquiry(
      { ...complete, organisation: '  Example Retail Ltd ' },
      publicSlugs,
    );
    expect(result).toEqual({ ok: true, errors: {}, value: complete });
  });

  it('accepts a general enquiry', () => {
    expect(
      validateField('solution', { ...complete, solution: GENERAL_INTEREST }, publicSlugs),
    ).toBeUndefined();
  });

  it('rejects a solution that is not public, such as a withheld one', () => {
    expect(
      validateField('solution', { ...complete, solution: 'policy-archive-assistant' }, publicSlugs),
    ).toBe('Choose a solution from the list, or “General enquiry”.');
  });

  it('explains a malformed email address, and clears once corrected', () => {
    expect(validateField('email', { ...complete, email: 'jane@' }, publicSlugs)).toBe(
      'Enter an email address in the format name@company.com.',
    );
    expect(validateField('email', complete, publicSlugs)).toBeUndefined();
  });

  it('enforces length limits', () => {
    const longName = 'x'.repeat(LIMITS.organisation + 1);
    const longMessage = 'x'.repeat(LIMITS.message + 1);
    expect(
      validateField('organisation', { ...complete, organisation: longName }, publicSlugs),
    ).toMatch(/to 120 characters or fewer/);
    expect(validateField('message', { ...complete, message: longMessage }, publicSlugs)).toMatch(
      /to 2,000 characters or fewer/,
    );
  });
});

describe('isValidEmail', () => {
  it.each(['name@company.com', ' name@company.co.uk ', 'first.last+tag@sub.company.org'])(
    'accepts %s',
    (email) => {
      expect(isValidEmail(email)).toBe(true);
    },
  );

  it.each(['name@', 'name@company', 'name@@company.com', 'na me@company.com', '@company.com'])(
    'rejects %s',
    (email) => {
      expect(isValidEmail(email)).toBe(false);
    },
  );
});

describe('length limits at their exact boundaries (values are trimmed first)', () => {
  const at = (field: 'organisation' | 'email' | 'message', value: string) =>
    validateField(field, { ...complete, [field]: value }, publicSlugs);
  const emailOfLength = (length: number) =>
    `${'a'.repeat(length - '@example.com'.length)}@example.com`;

  it('accepts an organisation name of exactly 120 characters and rejects 121', () => {
    expect(at('organisation', 'x'.repeat(120))).toBeUndefined();
    expect(at('organisation', `  ${'x'.repeat(120)}  `)).toBeUndefined();
    expect(at('organisation', 'x'.repeat(121))).toMatch(/120 characters or fewer/);
  });

  it('accepts an email address of exactly 254 characters and rejects 255', () => {
    expect(emailOfLength(254)).toHaveLength(254);
    expect(at('email', emailOfLength(254))).toBeUndefined();
    expect(at('email', ` ${emailOfLength(254)} `)).toBeUndefined();
    expect(at('email', emailOfLength(255))).toMatch(/format name@company.com/);
  });

  it('accepts a message of exactly 2,000 characters and rejects 2,001', () => {
    expect(at('message', 'x'.repeat(2000))).toBeUndefined();
    expect(at('message', `\n${'x'.repeat(2000)}\n`)).toBeUndefined();
    expect(at('message', 'x'.repeat(2001))).toMatch(/2,000 characters or fewer/);
  });

  it('treats a value of spaces only as empty', () => {
    expect(at('organisation', '   ')).toMatch(/Enter the name/);
    expect(at('message', ' \n ')).toMatch(/Tell us briefly/);
  });
});
