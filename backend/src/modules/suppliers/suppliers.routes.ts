import { Router, type RequestHandler } from 'express';
import { authorize } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { SuppliersController } from './suppliers.controller.js';
import { supplierSchema } from './suppliers.schema.js';
import type { SuppliersService } from './suppliers.service.js';

export function createSuppliersRouter(
  service: SuppliersService,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  const controller = new SuppliersController(service);

  router.get(
    '/',
    authenticate,
    authorize('Administrador', 'Empleado', 'Proveedor'),
    controller.list,
  );
  router.post(
    '/',
    authenticate,
    authorize('Administrador', 'Empleado'),
    validateBody(supplierSchema),
    controller.create,
  );
  router.put(
    '/:id',
    authenticate,
    authorize('Administrador', 'Empleado'),
    validateBody(supplierSchema),
    controller.update,
  );
  router.delete('/:id', authenticate, authorize('Administrador', 'Empleado'), controller.delete);

  return router;
}
