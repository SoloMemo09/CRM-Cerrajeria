import { Router, type RequestHandler } from 'express';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { PaymentsController } from './payments.controller.js';
import { createPaymentSchema } from './payments.schema.js';
import type { PaymentsService } from './payments.service.js';

export function createPaymentsRouter(
  service: PaymentsService,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  const controller = new PaymentsController(service);

  router.post('/', authenticate, validateBody(createPaymentSchema), controller.create);

  return router;
}
