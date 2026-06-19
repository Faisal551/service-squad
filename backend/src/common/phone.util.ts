export const PAKISTANI_PHONE_ERROR =
  'Enter a valid Pakistani mobile number (e.g. 03001234567)';

/** Normalize to 92XXXXXXXXXX for Pakistani mobiles */
export function normalizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, '');

  if (digits.startsWith('0092')) {
    digits = digits.slice(2);
  }

  if (digits.startsWith('92')) {
    return digits;
  }

  if (digits.startsWith('0')) {
    return `92${digits.slice(1)}`;
  }

  if (digits.startsWith('3') && digits.length === 10) {
    return `92${digits}`;
  }

  return digits;
}

export function isValidPakistaniPhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  return /^923[0-9]{9}$/.test(normalized);
}

export function assertValidPakistaniPhone(phone: string): void {
  if (!isValidPakistaniPhone(phone)) {
    throw new Error(PAKISTANI_PHONE_ERROR);
  }
}

export function isEmailIdentifier(value: string): boolean {
  return value.includes('@');
}
