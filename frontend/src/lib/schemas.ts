import { z } from 'zod';

/** Validates the new-user form. Mirrors the backend's create-user DTO. */
export const createUserSchema = z.object({
  email: z.email({ message: 'Please enter a valid email address' }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

/** Shape of a user as returned by the API. */
export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type User = z.infer<typeof userSchema>;
