import { z } from 'zod';
import { BadRequestError } from '../errors/app-error.js';

const idSchema = z.coerce.number().int().positive();

export function parseIdParam(value: unknown, name = 'id'): number {
  const result = idSchema.safeParse(value);
  if (!result.success) {
    throw new BadRequestError(`${name} inválido`);
  }
  return result.data;
}
