import { Router, type RequestHandler } from 'express';
import { authorize } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { CategoriesController } from './categories.controller.js';
import { categorySchema } from './categories.schema.js';
import type { CategoriesService } from './categories.service.js';

export function createCategoriesRouter(
  service: CategoriesService,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  const controller = new CategoriesController(service);

  router.get('/', controller.list);
  router.post(
    '/',
    authenticate,
    authorize('Administrador'),
    validateBody(categorySchema),
    controller.create,
  );
  router.put(
    '/:id',
    authenticate,
    authorize('Administrador'),
    validateBody(categorySchema),
    controller.update,
  );
  router.delete('/:id', authenticate, authorize('Administrador'), controller.delete);

  return router;
}
