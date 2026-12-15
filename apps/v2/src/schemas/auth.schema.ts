import { z } from 'zod';
import { ErrorMessage } from '../constants/index.js';

export const signUpSchema = z.object({
  body: z
    .object({
      email: z.string().email(ErrorMessage.INVALID_EMAIL),
      password: z.string().min(8, ErrorMessage.PASSWORD_MIN_LENGTH),
      name: z.string().min(2, ErrorMessage.NAME_MIN_LENGTH),
      phoneNumber: z.string().optional(),
    })
    .passthrough(),
});

export const signInEmailSchema = z.object({
  body: z
    .object({
      email: z.string().email(ErrorMessage.INVALID_EMAIL),
      password: z.string().min(1, ErrorMessage.PASSWORD_REQUIRED),
    })
    .passthrough(),
});

export const forgetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email(ErrorMessage.INVALID_EMAIL),
    redirectTo: z.string().url(ErrorMessage.INVALID_REDIRECT_URL).optional(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    newPassword: z.string().min(8, ErrorMessage.NEW_PASSWORD_MIN_LENGTH),
    token: z.string().min(1, ErrorMessage.RESET_TOKEN_REQUIRED),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, ErrorMessage.CURRENT_PASSWORD_REQUIRED),
    newPassword: z.string().min(8, ErrorMessage.NEW_PASSWORD_MIN_LENGTH),
    revokeOtherSessions: z.boolean().optional(),
  }),
});

export const sendVerificationEmailSchema = z.object({
  body: z.object({
    email: z.string().email(ErrorMessage.INVALID_EMAIL),
  }),
});

export const verifyEmailSchema = z.object({
  query: z
    .object({
      token: z.string().min(1, ErrorMessage.VERIFICATION_TOKEN_REQUIRED).optional(),
    })
    .optional(),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInEmailInput = z.infer<typeof signInEmailSchema>;
export type ForgetPasswordInput = z.infer<typeof forgetPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type SendVerificationEmailInput = z.infer<typeof sendVerificationEmailSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
