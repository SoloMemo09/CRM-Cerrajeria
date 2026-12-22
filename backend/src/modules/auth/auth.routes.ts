import { Router } from 'express';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { AuthController } from './auth.controller.js';
import { loginSchema, logoutSchema, refreshSchema, registerSchema } from './auth.schema.js';
import type { AuthService } from './auth.service.js';

export function createAuthRouter(service: AuthService): Router {
  const router = Router();
  const controller = new AuthController(service);

  router.post('/registro', validateBody(registerSchema), controller.register);
  router.post('/login', validateBody(loginSchema), controller.login);
  router.post('/refresh', validateBody(refreshSchema), controller.refresh);
  router.post('/logout', validateBody(logoutSchema), controller.logout);

  return router;
}
