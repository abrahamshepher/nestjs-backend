import { z } from 'zod';

export const signupSchema = z.object({
  email: z.email({ message: 'A valid email address is required' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' }),
});

export type SignupDto = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.email({ message: 'A valid email address is required' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export type LoginDto = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, { message: 'refreshToken is required' }),
});

export type RefreshDto = z.infer<typeof refreshSchema>;
