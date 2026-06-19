export type FieldErrors = Record<string, string>;

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
}

export function validateCategoryName(name: string): string | null {
  const value = name.trim();
  if (!value) return 'Category name is required';
  if (value.length < 2) return 'Category name must be at least 2 characters';
  if (value.length > 60) return 'Category name must be 60 characters or less';
  return null;
}

export function validateCategoryIcon(icon: string): string | null {
  if (!icon) return 'Please select a category icon';
  return null;
}

export function validateRejectionReason(reason: string): string | null {
  const value = reason.trim();
  if (!value) return 'Rejection reason is required';
  if (value.length < 5) return 'Reason must be at least 5 characters';
  if (value.length > 300) return 'Reason must be 300 characters or less';
  return null;
}

export function hasFieldErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
