import { Router, type RequestHandler } from 'express';
import { authorize } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { UsersController } from './users.controller.js';
import { createUserSchema, updateUserSchema } from './users.schema.js';
import type { UsersService } from './users.service.js';

export function createUsersRouter(service: UsersService, authenticate: RequestHandler): Router {
  const router = Router();
  const controller = new UsersController(service);

  router.use(authenticate, authorize('Administrador'));
  router.get('/', controller.list);
  router.post('/', validateBody(createUserSchema), controller.create);
  router.put('/:id', validateBody(updateUserSchema), controller.update);
  router.delete('/:id', controller.delete);

  return router;
}
