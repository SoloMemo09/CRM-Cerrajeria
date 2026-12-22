import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { env } from '../../config/env.js';
import { AppError } from '../errors/app-error.js';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ exito: false, mensaje: 'Ruta no encontrada' });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  let statusCode = 500;
  let message = 'Error interno del servidor';
  let details: unknown;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    details = error.details;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Datos inválidos';
    details = error.issues.map((issue) => ({
      campo: issue.path.join('.') || 'general',
      mensaje: issue.message,
    }));
  } else if (
    error &&
    typeof error === 'object' &&
    'type' in error &&
    (error as { type?: unknown }).type === 'entity.parse.failed'
  ) {
    statusCode = 400;
    message = 'JSON inválido';
  } else if (env.NODE_ENV !== 'test') {
    console.error(error);
  }

  res.status(statusCode).json({
    exito: false,
    mensaje: message,
    ...(details === undefined ? {} : { detalles: details }),
  });
};
