import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.email({ message: 'A valid email address is required' }),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
