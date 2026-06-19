import { z } from 'zod';
import { isValidPakistaniPhone, PAKISTANI_PHONE_ERROR } from './phone';

export const loginSchema = z.object({
  identifier: z.string().min(3, 'Enter your email or phone number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
}).superRefine((data, ctx) => {
  if (!data.identifier.includes('@') && !isValidPakistaniPhone(data.identifier)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: PAKISTANI_PHONE_ERROR,
      path: ['identifier'],
    });
  }
});

const passwordFields = {
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
};

const passwordMatchRefine = {
  message: 'Passwords do not match',
  path: ['confirmPassword'] as const,
};

export const registerEmailSchema = z
  .object({
    signupMethod: z.literal('email'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    ...passwordFields,
  })
  .refine((data) => data.password === data.confirmPassword, passwordMatchRefine);

export const registerPhoneSchema = z
  .object({
    signupMethod: z.literal('phone'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
    phone: z.string().min(10, 'Enter a valid phone number'),
    ...passwordFields,
  })
  .refine((data) => data.password === data.confirmPassword, passwordMatchRefine);

export type RegisterEmailFormData = z.infer<typeof registerEmailSchema>;
export type RegisterPhoneFormData = z.infer<typeof registerPhoneSchema>;
export type RegisterFormData = RegisterEmailFormData | RegisterPhoneFormData;

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  avatar: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export const providerOnboardingSchema = z.object({
  categoryId: z.string().min(1, 'Please select a category'),
  businessName: z.string().min(2, 'Business name is required'),
  bio: z.string().min(10, 'Bio must be at least 10 characters'),
  experienceYears: z.coerce.number().min(0, 'Experience must be 0 or more'),
  city: z.string().min(2, 'City is required'),
  serviceAreas: z.string().min(2, 'Add at least one service area'),
  phone: z.string().optional(),
  portfolioImages: z.string().optional(),
});

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

export type ProviderOnboardingFormData = z.infer<typeof providerOnboardingSchema>;
export type ReviewFormData = z.infer<typeof reviewSchema>;
