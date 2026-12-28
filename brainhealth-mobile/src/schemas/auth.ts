import { z } from 'zod';

// Same rules as the web app (brainhealth-frontend/src/schemas), phrased kindly.
export const signInSchema = z.object({
  email: z.string().min(1, 'Please enter your email').email('That email does not look quite right'),
  password: z.string().min(1, 'Please enter your password'),
});
export type SignInFormValues = z.infer<typeof signInSchema>;

const email = z.string().min(1, 'Please enter your email').email('That email does not look quite right');
const newPassword = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(128, 'Please use at most 128 characters')
  .regex(/[A-Z]/, 'Add at least one capital letter')
  .regex(/[0-9]/, 'Add at least one number');

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, 'Please tell us what to call you (at least 2 letters)'),
    email,
    password: newPassword,
    confirmPassword: z.string().min(1, 'Please repeat your password'),
    acceptTerms: z.boolean().refine((v) => v === true, 'Please confirm to continue'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'The passwords do not match yet',
    path: ['confirmPassword'],
  });
export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    code: z.string().trim().regex(/^\d{6}$/, 'The code is the 6 digits from the email'),
    password: newPassword,
    confirmPassword: z.string().min(1, 'Please repeat your password'),
  })
  .refine((d) => d.password === d.confirmPassword, { message: 'The passwords do not match yet', path: ['confirmPassword'] });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const verifyEmailSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'The code is the 6 digits from the email'),
});
export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;
