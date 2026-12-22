import { Router, type RequestHandler } from 'express';
import { authorize } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { ShipmentsController } from './shipments.controller.js';
import { updateShipmentSchema } from './shipments.schema.js';
import type { ShipmentsService } from './shipments.service.js';

export function createShipmentsRouter(
  service: ShipmentsService,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  const controller = new ShipmentsController(service);

  router.put(
    '/:id_envio',
    authenticate,
    authorize('Administrador', 'Empleado', 'Ventas'),
    validateBody(updateShipmentSchema),
    controller.update,
  );

  return router;
}
