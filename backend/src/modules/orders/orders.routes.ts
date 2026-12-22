import { Router, type RequestHandler } from 'express';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { OrdersController } from './orders.controller.js';
import { createSaleSchema } from './orders.schema.js';
import type { OrdersService } from './orders.service.js';

export function createOrdersRouter(service: OrdersService, authenticate: RequestHandler): Router {
  const router = Router();
  const controller = new OrdersController(service);

  router.use(authenticate);
  router.post('/ventas', validateBody(createSaleSchema), controller.createSale);
  router.get('/historial', controller.history);
  router.get('/historial/:id_usuario', controller.userHistory);
  router.get('/ultimo-pedido/:id_usuario', controller.lastOrder);

  return router;
}
