import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { loadAuthConfig } from './config/auth.js';
import { env } from './config/env.js';
import { openApiSpec } from './config/swagger.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { PgAuthRepository } from './modules/auth/auth.repository.js';
import { AuthService } from './modules/auth/auth.service.js';
import { PgCategoryRepository } from './modules/categories/categories.repository.js';
import { createCategoriesRouter } from './modules/categories/categories.routes.js';
import { CategoriesService } from './modules/categories/categories.service.js';
import { PgOrdersRepository } from './modules/orders/orders.repository.js';
import { createOrdersRouter } from './modules/orders/orders.routes.js';
import { OrdersService } from './modules/orders/orders.service.js';
import { PgPaymentsRepository } from './modules/payments/payments.repository.js';
import { createPaymentsRouter } from './modules/payments/payments.routes.js';
import { PaymentsService } from './modules/payments/payments.service.js';
import { PgProductRepository } from './modules/products/products.repository.js';
import { createProductsRouter } from './modules/products/products.routes.js';
import { ProductsService } from './modules/products/products.service.js';
import { PgShipmentsRepository } from './modules/shipments/shipments.repository.js';
import { createShipmentsRouter } from './modules/shipments/shipments.routes.js';
import { ShipmentsService } from './modules/shipments/shipments.service.js';
import { PgSupplierRepository } from './modules/suppliers/suppliers.repository.js';
import { createSuppliersRouter } from './modules/suppliers/suppliers.routes.js';
import { SuppliersService } from './modules/suppliers/suppliers.service.js';
import { PgUsersRepository } from './modules/users/users.repository.js';
import { createUsersRouter } from './modules/users/users.routes.js';
import { UsersService } from './modules/users/users.service.js';
import type { Database } from './shared/db/database.js';
import { createAuthenticate } from './shared/middleware/auth.middleware.js';
import { errorHandler, notFoundHandler } from './shared/middleware/error.middleware.js';

export interface CreateAppDependencies {
  database: Database;
}

export function createApp({ database }: CreateAppDependencies): Express {
  const app = express();
  const authConfig = loadAuthConfig();

  const authService = new AuthService(new PgAuthRepository(database), authConfig);
  const authenticate = createAuthenticate(authService);

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api', createAuthRouter(authService));
  app.use(
    '/api/usuarios',
    createUsersRouter(
      new UsersService(new PgUsersRepository(database), authConfig.bcryptRounds),
      authenticate,
    ),
  );
  app.use(
    '/api/categorias',
    createCategoriesRouter(new CategoriesService(new PgCategoryRepository(database)), authenticate),
  );
  app.use(
    '/api/proveedores',
    createSuppliersRouter(new SuppliersService(new PgSupplierRepository(database)), authenticate),
  );
  app.use(
    '/api/productos',
    createProductsRouter(new ProductsService(new PgProductRepository(database)), authenticate),
  );
  app.use(
    '/api',
    createOrdersRouter(new OrdersService(new PgOrdersRepository(database)), authenticate),
  );
  app.use(
    '/api/envios',
    createShipmentsRouter(new ShipmentsService(new PgShipmentsRepository(database)), authenticate),
  );
  app.use(
    '/api/pagos',
    createPaymentsRouter(new PaymentsService(new PgPaymentsRepository(database)), authenticate),
  );

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
