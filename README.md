# Cerrajería ALBA

Sistema de tienda en línea y panel de gestión (CRM/POS) para Cerrajería ALBA. El proyecto moderniza la operación de una cerrajería local con catálogo interactivo para clientes y gestión interna de inventario, ventas y roles. El backend implementa autenticación JWT, RBAC, catálogo, ventas transaccionales, envíos y pagos simulados sobre PostgreSQL; el frontend vanilla consume esos contratos.

## Vista previa

| Inicio                               | Panel de administración                     | Carrito                                |
| ------------------------------------ | ------------------------------------------- | -------------------------------------- |
| ![Inicio](docs/capturas/index..jpeg) | ![Administración](docs/capturas/Admin.jpeg) | ![Carrito](docs/capturas/Carrito.jpeg) |

## Stack

| Capa          | Tecnología                                               |
| ------------- | -------------------------------------------------------- |
| Frontend      | HTML, CSS y JavaScript vanilla (sin framework)           |
| Backend       | Node.js 22, TypeScript, Express 5, Zod                   |
| API Docs      | Swagger UI / OpenAPI (`/api-docs`)                       |
| Base de datos | PostgreSQL en Supabase (SQL: migraciones + seeds)        |
| Auth          | JWT propio (access + refresh), hash de contraseñas, RBAC |
| Tests         | Vitest + Supertest                                       |
| Calidad       | ESLint (flat config) + Prettier                          |

## Requisitos

- Node.js `>= 22.12`
- npm `>= 9`
- PostgreSQL (local o Supabase) para persistencia real

## Inicio rápido

```bash
npm install
cp backend/.env.example backend/.env
# Completar DATABASE_URL y los secretos JWT en backend/.env
npm run db:setup
npm run dev
```

`db:setup` aplica el esquema y el catálogo base de forma transaccional e idempotente usando `DATABASE_URL`. Como alternativa manual, ejecuta `001_init.sql` y luego `001_catalog.sql` con `psql` o el SQL Editor de Supabase. El seed no crea usuarios ni credenciales; el primer administrador se promueve desde SQL tras registrarse.

Plan completo de Supabase y modelo relacional: [`docs/database/README.md`](docs/database/README.md).

Servicios locales:

- Frontend: http://localhost:3001
- API: http://localhost:3000/api/health
- Swagger UI: http://localhost:3000/api-docs

## Scripts raíz

| Script                                    | Descripción                                           |
| ----------------------------------------- | ----------------------------------------------------- |
| `npm run dev`                             | Levanta API (`3000`) y frontend (`3001`) en paralelo. |
| `npm run dev:api`                         | Solo backend con recarga (`tsx watch`).               |
| `npm run dev:web`                         | Solo frontend estático con `serve`.                   |
| `npm run build`                           | Compila TypeScript del backend a `backend/dist/`.     |
| `npm start`                               | Ejecuta el backend compilado.                         |
| `npm run db:migrate`                      | Aplica migraciones SQL pendientes con historial.      |
| `npm run db:seed`                         | Aplica seeds SQL pendientes con historial.            |
| `npm run db:setup`                        | Ejecuta migraciones y luego seeds.                    |
| `npm run typecheck`                       | Verifica tipos sin emitir.                            |
| `npm run lint` / `npm run lint:fix`       | Linter del backend.                                   |
| `npm test` / `npm run test:watch`         | Tests backend y frontend con Vitest.                  |
| `npm run format` / `npm run format:check` | Formato con Prettier.                                 |

## API

- Auth: `POST /api/registro`, `/api/login`, `/api/refresh`, `/api/logout`.
- Usuarios: `/api/usuarios` (solo `Administrador`).
- Catálogo: `/api/productos` (lectura pública), `/api/categorias` (lectura pública), `/api/proveedores`.
- Ventas: `POST /api/ventas`, `GET /api/historial`, `GET /api/historial/:id_usuario`, `GET /api/ultimo-pedido/:id_usuario`.
- Envíos: `PUT /api/envios/:id_envio` (`Administrador`, `Empleado`, `Ventas`).
- Pagos simulados: `POST /api/pagos`; nunca se aceptan ni almacenan tarjeta, CVV ni fecha de vencimiento.

Las rutas protegidas usan `Authorization: Bearer <accessToken>`. El frontend guarda y rota los tokens con `frontend/js/lib/session.js` y `frontend/js/lib/api.js`.

## Estructura

```text
frontend/                 # Pantallas HTML/CSS/JS vanilla
backend/                  # API REST TypeScript (workspace npm)
  src/
    server.ts, app.ts     # Bootstrap y composition root
    config/               # env (Zod), auth, Swagger
    shared/               # db, errors, middleware, security, types, utils
    modules/              # auth, users, products, categories, suppliers, orders, shipments, payments
  db/{migrations,seeds}/  # Esquema SQL y catálogo base versionados
  tests/{unit,integration}/
docs/architecture/        # Documentación del Modelo C4
docs/database/            # Panorama y plan de Supabase
docs/capturas/            # Capturas de referencia visual
Features/                 # Tareas planificadas del proyecto
```

## Documentación

- Arquitectura C4: [`docs/architecture/README.md`](docs/architecture/README.md)
- Base de datos y plan Supabase: [`docs/database/README.md`](docs/database/README.md)
- Guía para agentes: [`AGENTS.md`](AGENTS.md)

## Estado

- Tareas `001`, `002`, `003` y `005` completadas: monorepo, frontend vanilla consolidado, backend completo, base de datos versionada con runner/seed idempotentes y plan de vinculación con Supabase.
- Tests: 27 de backend (unitarios, integración, runner de migraciones/seed y PostgreSQL en memoria) y 60 de frontend.
- Pendiente operativo: ejecutar `db:setup` con las credenciales reales de Supabase y definir la estrategia de despliegue en producción.
