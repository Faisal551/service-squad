/** Display Pakistan numbers as 03XX... when stored as 92... */
export function formatPhoneDisplay(phone: string | null | undefined): string {
  if (!phone) return '';

  const digits = phone.replace(/\D/g, '');

  if (digits.startsWith('92') && digits.length >= 12) {
    return `0${digits.slice(2)}`;
  }

  return phone;
}

export const PAKISTANI_PHONE_ERROR =
  'Enter a valid Pakistani mobile number (e.g. 03001234567)';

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
