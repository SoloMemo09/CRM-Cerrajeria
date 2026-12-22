function getErrorMessage(error: unknown): string | undefined {
  if (!error || typeof error !== 'object' || !('message' in error)) return undefined;
  const message = (error as { message?: unknown }).message;
  return typeof message === 'string' ? message : undefined;
}

export function getPgErrorCode(error: unknown): string | undefined {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string') return code;
  }

  const message = getErrorMessage(error) ?? '';
  if (message.includes('violates foreign key constraint')) return '23503';
  if (message.includes('duplicate key value violates unique constraint')) return '23505';
  if (message.includes('violates check constraint') || message.includes('check constraint')) {
    if (message.includes('violated') || message.includes('violates')) return '23514';
  }
  return undefined;
}

export function isUniqueViolation(error: unknown): boolean {
  return getPgErrorCode(error) === '23505';
}

export function isForeignKeyViolation(error: unknown): boolean {
  return getPgErrorCode(error) === '23503';
}

export function isCheckViolation(error: unknown): boolean {
  return getPgErrorCode(error) === '23514';
}
