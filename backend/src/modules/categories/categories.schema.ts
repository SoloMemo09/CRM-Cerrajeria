import { z } from 'zod';

export const categorySchema = z.object({ nombre: z.string().trim().min(1).max(80) }).strict();
