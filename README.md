# Cerrajería ALBA

Sistema de tienda en línea y panel de gestión (CRM/POS) para Cerrajería ALBA. El proyecto moderniza la operación de una cerrajería local con catálogo interactivo para clientes y administración interna de inventario, ventas, envíos y pagos simulados. El backend expone una API REST sobre PostgreSQL con autenticación JWT propia y RBAC; el frontend estático consume esos contratos.

> Proyecto en evolución hacia un producto local-first de portafolio. No está desplegado al público general; las mejoras planificadas para llevarlo a versión profesional están en [`plan.md`](plan.md).

## Vista previa

| Inicio                               | Panel de administración                     | Carrito                                |
| ------------------------------------ | ------------------------------------------- | -------------------------------------- |
| ![Inicio](docs/capturas/index..jpeg) | ![Administración](docs/capturas/Admin.jpeg) | ![Carrito](docs/capturas/Carrito.jpeg) |

## Estado actual

- Tareas `001`, `002`, `003` y `005` completadas: monorepo, frontend vanilla consolidado, backend completo y base de datos versionada con runner/seed idempotentes.
- Base de desarrollo vinculada en Supabase: esquema y catálogo aplicados, historial de migraciones/seeds sincronizado, RLS restrictiva activada y permisos anónimos revocados.
- Verificado contra la base real: `db:setup` omite lo ya aplicado, `GET /api/health` responde `200` y `GET /api/productos` devuelve el catálogo.
- Verificación local en verde: 27 pruebas de backend, 60 de frontend, formato, lint, tipos y build.
- Próxima etapa: ejecutar el roadmap de [`plan.md`](plan.md) (demo local reproducible, núcleo CRM, UX, hardening, E2E/CI y cierre de portafolio).

## Funcionalidades

- Catálogo público con categorías, búsqueda, imágenes y carrito persistido en el navegador.
- Registro e inicio de sesión; el registro crea cuentas con rol `Cliente`.
- Venta transaccional: precios y totales se calculan en la base, el stock se descuenta con reserva condicional y cualquier fallo revierte la operación.
- Historial de pedidos propio para clientes y vista global para personal autorizado.
- Administración de usuarios, productos, categorías y proveedores.
- Seguimiento de envíos con actualización de estado y sincronización del pedido.
- Pago simulado con monto tomado del pedido y referencia opcional; nunca se aceptan ni almacenan datos de tarjeta, vencimiento o CVV.
- Documentación interactiva de la API con Swagger UI.

### Roles y permisos

| Rol             | Alcance principal                                                           |
| --------------- | --------------------------------------------------------------------------- |
| `Administrador` | Gestión completa: usuarios, catálogo, proveedores, pedidos, envíos y pagos. |
| `Empleado`      | Catálogo, proveedores, pedidos y envíos.                                    |
| `Ventas`        | Consulta de catálogo, pedidos y actualización de envíos.                    |
| `Proveedor`     | Consulta y gestión de productos; historial propio.                          |
| `Cliente`       | Catálogo, compra, pago simulado, historial y seguimiento de sus pedidos.    |

Los permisos efectivos se aplican en la API. El frontend adapta la navegación según el rol almacenado en la sesión.

## Stack

| Capa          | Tecnología                                                  |
| ------------- | ----------------------------------------------------------- |
| Frontend      | HTML, CSS y JavaScript vanilla con `fetch`                  |
| Backend       | Node.js 22, TypeScript estricto, Express 5 y Zod            |
| API Docs      | Swagger UI / OpenAPI (`/api-docs`)                          |
| Base de datos | PostgreSQL 17 en Supabase mediante SQL versionado           |
| Auth          | JWT propio (access + refresh con rotación), bcrypt y RBAC   |
| Seguridad     | Helmet, CORS por origen, validación estricta y RLS deny-all |
| Tests         | Vitest, Supertest y PostgreSQL en memoria (`pg-mem`)        |
| Calidad       | ESLint, Prettier y TypeScript                               |

## Requisitos

- Node.js `>= 22.12`
- npm `>= 9`
- PostgreSQL accesible mediante `DATABASE_URL` (desarrollo actual en Supabase)

## Inicio rápido

```bash
npm install
cp backend/.env.example backend/.env
# Completar DATABASE_URL y, si se desea, secretos JWT propios en backend/.env
npm run db:setup
npm run dev
```

`db:setup` aplica migraciones y catálogo de forma transaccional e idempotente usando el historial `schema_migrations` y `schema_seeds`. Como alternativa manual, ejecutar `backend/db/migrations/001_init.sql` y luego `backend/db/seeds/001_catalog.sql` en `psql` o el SQL Editor de Supabase. El seed no crea usuarios ni credenciales.

El primer administrador se crea registrándose desde la interfaz y promoviendo la cuenta desde SQL:

```sql
UPDATE usuarios
SET tipo_usuario = 'Administrador'
WHERE correo = 'admin@ejemplo.com'
RETURNING id_usuario, correo, tipo_usuario;
```

Después hay que cerrar sesión e iniciar de nuevo para obtener un token con el rol actualizado.

### Servicios locales

- Frontend: http://localhost:3001
- API: http://localhost:3000/api/health
- Swagger UI: http://localhost:3000/api-docs

### Variables de entorno

| Variable                  | Uso                                                                 |
| ------------------------- | ------------------------------------------------------------------- |
| `NODE_ENV`                | `development`, `test` o `production`.                               |
| `PORT`                    | Puerto de la API, por defecto `3000`.                               |
| `CORS_ORIGIN`             | Origen permitido del frontend, por defecto `http://localhost:3001`. |
| `DATABASE_URL`            | Cadena PostgreSQL con `sslmode=require` en Supabase.                |
| `JWT_ACCESS_SECRET`       | Secreto de access tokens; obligatorio cambiarlo en producción.      |
| `JWT_REFRESH_SECRET`      | Secreto distinto para refresh tokens.                               |
| `JWT_ACCESS_TTL_SECONDS`  | Vigencia del access token, por defecto `900`.                       |
| `JWT_REFRESH_TTL_SECONDS` | Vigencia del refresh token, por defecto `604800`.                   |
| `BCRYPT_ROUNDS`           | Coste de bcrypt, entre `10` y `15`.                                 |

No versionar `backend/.env` ni credenciales reales. La plantilla está en `backend/.env.example`.

## Scripts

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
| `npm test` / `npm run test:watch`         | Tests de backend y frontend con Vitest.               |
| `npm run format` / `npm run format:check` | Formato con Prettier.                                 |

## API

- Salud: `GET /api/health`.
- Auth: `POST /api/registro`, `POST /api/login`, `POST /api/refresh`, `POST /api/logout`.
- Usuarios: `GET/POST/PUT/DELETE /api/usuarios` (solo `Administrador`).
- Categorías: lectura pública y CRUD para `Administrador`.
- Proveedores: lectura para personal y CRUD para `Administrador`/`Empleado`.
- Productos: lectura pública y CRUD para `Administrador`/`Empleado`/`Proveedor`.
- Ventas: `POST /api/ventas`, `GET /api/historial`, `GET /api/historial/:id_usuario`, `GET /api/ultimo_pedido/:id_usuario`.
- Envíos: `PUT /api/envios/:id_envio` para `Administrador`, `Empleado` y `Ventas`.
- Pagos: `POST /api/pagos` para el dueño del pedido o personal autorizado.

Las rutas protegidas requieren `Authorization: Bearer <accessToken>`. El cliente renueva una vez ante `401` usando el refresh token y limpia la sesión si la renovación falla. El contrato completo está disponible en `/api-docs` y en [`backend/src/config/swagger.ts`](backend/src/config/swagger.ts).

## Base de datos

El esquema está versionado en `backend/db/migrations/001_init.sql` y el catálogo base en `backend/db/seeds/001_catalog.sql`.

| Tabla                                | Propósito                                   |
| ------------------------------------ | ------------------------------------------- |
| `usuarios`                           | Cuentas, perfiles, rol y estado activo.     |
| `refresh_tokens`                     | Sesiones renovables, rotación y revocación. |
| `categorias`                         | Clasificación del catálogo.                 |
| `proveedores`                        | Origen de los productos.                    |
| `productos`                          | Catálogo, precios y existencias.            |
| `pedidos`                            | Cabecera de venta, estado y total.          |
| `detalles_pedido`                    | Líneas con precio histórico y subtotal.     |
| `envios`                             | Seguimiento logístico por pedido.           |
| `pagos`                              | Registro de pagos simulados por pedido.     |
| `schema_migrations` / `schema_seeds` | Historial del runner de base de datos.      |

Reglas clave:

- Importes en `NUMERIC(10, 2)` y cantidades enteras no negativas.
- Precios, subtotales y totales se calculan en el servidor con datos de la base.
- Eliminación restringida de categorías, proveedores y productos con relaciones.
- En Supabase las tablas usan RLS restrictiva sin políticas para `anon`/`authenticated`; el backend accede por conexión directa y aplica su propio RBAC. No se usa el SDK de Supabase en el navegador.

Plan de base de datos y modelo entidad-relación: [`docs/database/README.md`](docs/database/README.md).

## Seguridad

- Contraseñas con bcrypt; nunca se devuelven en respuestas.
- Access tokens firmados con vigencia corta; refresh tokens almacenados como hash SHA-256.
- Rotación de refresh tokens y revocación en logout.
- Validación estricta de cuerpos con Zod; rechazo de campos desconocidos.
- Helmet para cabeceras HTTP y CORS restringido a `CORS_ORIGIN`.
- Pagos simulados sin almacenamiento de datos financieros sensibles.
- Secretos fuera del repositorio en `backend/.env`.
- Pruebas de autorización por rol y de acceso a pedidos ajenos.

Riesgos conocidos y pendientes del roadmap: rate limiting, revalidación inmediata de usuarios desactivados, rotación de refresh atómica ante concurrencia, auditoría de acciones y alcance de productos por proveedor.

## Pruebas y calidad

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Cobertura actual:

- Backend: 7 archivos y 27 pruebas (unitarias e integración con `pg-mem`), incluyendo migraciones, seed idempotente, runner SQL, auth, usuarios, catálogo, ventas transaccionales y pagos.
- Frontend: 7 archivos y 60 pruebas sobre pantallas, layout por rol, carrito, sesión/refresh, API, formato y catálogo.

## Estructura

```text
frontend/                 # 28 pantallas HTML/CSS/JS vanilla y pruebas
backend/                  # API REST TypeScript (workspace npm)
  src/
    server.ts, app.ts     # Bootstrap y composition root
    config/               # env (Zod), auth y Swagger/OpenAPI
    shared/               # db, errores, middleware, seguridad y tipos
    modules/              # auth, users, products, categories, suppliers, orders, shipments, payments
  db/{migrations,seeds}/  # Esquema SQL y catálogo base versionados
  tests/{unit,integration}/
docs/architecture/        # Documentación del Modelo C4
docs/database/            # Modelo relacional y plan de Supabase
docs/capturas/            # Capturas de referencia visual
plan.md                   # Roadmap de evolución a v1.0
```

## Documentación

- Plan de mejoras y roadmap: [`plan.md`](plan.md)
- Arquitectura C4: [`docs/architecture/README.md`](docs/architecture/README.md)
- Base de datos: [`docs/database/README.md`](docs/database/README.md)
- OpenAPI interactivo: http://localhost:3000/api-docs

## Próximos pasos

El plan completo está en [`plan.md`](plan.md). Orden recomendado:

1. Demo local reproducible con PostgreSQL en Docker y datos sintéticos.
2. Núcleo CRM: dashboard, clientes, detalle de pedidos, cancelaciones, inventario y reportes.
3. Renovación UX: componentes accesibles, checkout completo, guardas de rol y tablas con filtros/paginación.
4. Hardening: rate limiting, observabilidad, idempotencia y auditoría de seguridad.
5. Pruebas E2E con Playwright e integración continua en GitHub Actions.
6. Cierre de portafolio: capturas/GIF, caso de estudio, ADRs y release `v1.0.0`.
