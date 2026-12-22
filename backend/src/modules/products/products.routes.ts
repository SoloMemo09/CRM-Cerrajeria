import { Router, type RequestHandler } from 'express';
import { authorize } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { ProductsController } from './products.controller.js';
import { productSchema } from './products.schema.js';
import type { ProductsService } from './products.service.js';

export function createProductsRouter(
  service: ProductsService,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  const controller = new ProductsController(service);
  const canManage = [authenticate, authorize('Administrador', 'Empleado', 'Proveedor')];

  router.get('/', controller.list);
  router.post('/', ...canManage, validateBody(productSchema), controller.create);
  router.put('/:id', ...canManage, validateBody(productSchema), controller.update);
  router.delete('/:id', ...canManage, controller.delete);

  return router;
}
