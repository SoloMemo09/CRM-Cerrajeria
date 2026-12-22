# AGENTS.md — Cerrajería ALBA

## Decisiones de la reconstrucción
- Conservar paridad funcional y hacer hardening de seguridad; es un proyecto escolar en transición a producto profesional.
- Mantener la identidad visual actual (paleta naranja/slate, tipografía Inter, layout). No rediseñar salvo petición explícita.
- Frontend: HTML/CSS/JS vanilla, sin framework.
- Backend: Node.js 22 + TypeScript estricto + Express 5, validación con Zod, documentación con Swagger/OpenAPI.
- Base de datos: PostgreSQL en Supabase usando SQL (migraciones + seed). No hay datos reales que migrar.
- Auth: JWT propio (access + refresh), contraseñas con bcrypt y RBAC real.
- Pagos: solo simulados; nunca almacenar número de tarjeta, vencimiento ni CVV.
- Despliegue: se trabaja primero en local; estrategia de producción pendiente.

## Estado actual (tareas 001, 002, 003 y 005 completadas)
- Monorepo con npm workspaces: `backend/` y `frontend/`.
- Frontend consolidado en `frontend/` (`css/`, `js/`, `img/` y 28 pantallas HTML). La antigua duplicación `public/` vs `Backend-Cerrajeria/public/` fue eliminada; `Img` → `img` y `Carrito.html` → `carrito.html`.
- Las 28 pantallas comparten `css/styles.css` y el punto de entrada `js/app.js`; el layout y la navegación por rol se renderizan con `js/lib/layout.js`. Los formularios y tablas usan IDs/`data-*` conectados a módulos en `js/pages/`. Sin CSS/JS/handlers inline ni URLs de API hardcodeadas fuera de `js/config.js`.
- Roles canónicos: `Administrador`, `Empleado`, `Ventas`, `Proveedor`, `Cliente`. El pago es simulado (`metodo_pago` + `referencia` opcional; sin tarjeta/CVV/vencimiento).
- Frontend con Vitest: 7 archivos (60 tests) cubren pantallas, layout, carrito, sesión, API, formato y catálogo.
- Backend completo en `backend/`: Express 5 + Zod + Swagger UI (`/api-docs`) + `pg` + JWT/bcryptjs. Módulos implementados: `auth`, `users`, `products`, `categories`, `suppliers`, `orders`, `shipments`, `payments`.
- Esquema SQL versionado en `backend/db/migrations/001_init.sql` y catálogo base idempotente en `backend/db/seeds/001_catalog.sql` (sin usuarios ni credenciales).
- Base de datos vinculada por `DATABASE_URL` con `createRuntimeDatabase`; runner transaccional con historial (`schema_migrations`, `schema_seeds`) en `backend/src/shared/db/migrator.ts`, CLI en `backend/src/db/cli.ts` y scripts `db:migrate`, `db:seed`, `db:setup`.
- Plan y panorama de Supabase en `docs/database/README.md`; ejecución remota pendiente de credenciales reales del proyecto.
- Auth: registro, login, refresh con rotación y revocación de refresh tokens hasheados, logout y RBAC. Las rutas protegidas esperan `Authorization: Bearer <accessToken>`.
- Ventas: creación transaccional con precios/totales tomados de la base, descuento de stock con reserva condicional y rollback, e historial propio o autorizado para staff.
- Pagos: monto tomado del pedido, referencia opcional, sin duplicados por pedido y con rechazo de datos de tarjeta/CVV/vencimiento.
- Documentación OpenAPI en `backend/src/config/swagger.ts`; documentación C4 en `docs/architecture/`; capturas de referencia en `docs/capturas/`.
- Código legado, `Backend-Cerrajeria/`, duplicados, `node_modules` versionado, `ngrok.exe` y archivos basura eliminados del árbol de trabajo.
- Tests backend: 7 archivos (27 tests) unitarios y de integración con PostgreSQL en memoria (`pg-mem`), incluyendo migraciones, seed idempotente y runner.
- Estado de verificación final: `format:check`, `typecheck`, `lint`, `test` (27 backend + 60 frontend) y `build` en verde.

## Comandos verificados (desde la raíz)
- Instalar: `npm install` (workspaces).
- Desarrollo completo: `npm run dev` (API en `:3000` + web en `:3001`).
- Solo API: `npm run dev:api` (`tsx watch`). Solo web: `npm run dev:web` (`serve` en `:3001`).
- Build backend: `npm run build`; ejecutar compilado: `npm start` (`backend/dist/server.js`).
- Verificación: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Base de datos: configurar `backend/.env` y ejecutar `npm run db:setup` (migraciones + seed) con `psql`/SQL Editor como alternativa manual.
- Variables: copiar `backend/.env.example` a `backend/.env` y completar `DATABASE_URL` y los secretos JWT. El backend usa `PORT=3000` y `CORS_ORIGIN=http://localhost:3001`.
- Endpoints: `GET /api/health`; auth en `/api/registro`, `/api/login`, `/api/refresh`, `/api/logout`; CRUD en `/api/usuarios`, `/api/productos`, `/api/categorias`, `/api/proveedores`; ventas en `/api/ventas`, `/api/historial`, `/api/historial/:id_usuario`, `/api/ultimo-pedido/:id_usuario`; envíos en `PUT /api/envios/:id_envio`; pagos en `POST /api/pagos`; Swagger UI en `/api-docs`.

## Trampas verificadas
- Toda URL de API en el frontend debe salir de `frontend/js/config.js`; no volver a hardcodear `http://localhost:3000` en páginas o módulos.
- Varias pantallas arman `img/${nombre}.jpg` con el nombre del producto; en Linux la coincidencia con `frontend/img/` (`Identificadores.jpg`, `Carcasa de Spark.jpg`, etc.) es sensible a mayúsculas/espacios. Usar `productImageUrl` y mantener fallback.
- Los tests de pantallas rechazan CSS/JS/handlers inline, URLs hardcodeadas, imágenes inexistentes y roles legacy (`"Área de ventas"`); mantener el contrato de `frontend/tests/screens.test.js`.
- No usar `*.sql` fuera de `backend/db/`; las migraciones viven en `backend/db/migrations/` y los seeds en `backend/db/seeds/`.
- Los módulos no deben importar archivos internos de otros módulos; utilidades como hashing de contraseñas viven en `backend/src/shared/security/`.
- En tests con `pg-mem` no usar `::float8` ni comparar directamente strings numéricos; normalizar con `Number(...)`.
- `pg-mem` falla con `CREATE TABLE IF NOT EXISTS ... PRIMARY KEY` y con subqueries escalares dentro de `INSERT ... SELECT`; el runner consulta `information_schema` antes de crear tablas de historial y el seed usa `JOIN`/`NOT EXISTS`.
- Los errores FK/check de `pg-mem` no siempre traen `code`; `shared/db/pg-errors.ts` también reconoce mensajes.
- Las rutas protegidas requieren access token; el cliente renueva con refresh token una vez ante `401` y limpia sesión si falla.

## Convenciones al trabajar
- Una sola fuente de verdad por capa: `frontend/`, `backend/`, `backend/db/`. No reintroducir duplicados.
- Limpieza del legado: una vez que una pantalla, flujo o módulo esté migrado y verificado (tests en verde y paridad funcional), eliminar del árbol el HTML, JS, CSS, controlador o archivo antiguo reemplazado y cualquier duplicado; no conservar copias antiguas "por si acaso". Los 28 HTML de `frontend/` son la implementación vigente y no se eliminan.
- Seguir C4/SOLID: `routes → controller → service → repository`; servicios dependen de interfaces, nunca de `pg`; composition root en `app.ts`/`server.ts`.
- Al tocar un flujo, corregir los problemas de seguridad en vez de replicarlos.
- Preservar la identidad visual existente.
- Tests con Vitest/Supertest en `backend/tests/` y Vitest en `frontend/tests/`; usar el skill `test-driven-development` para features/bugfixes y `security-audit` para revisiones de seguridad.
- Trabajar las tareas en orden desde `Features/` (`001`, `002`, `003` y `005` completadas).
- Para documentación actualizada de librerías/APIs, usar el MCP Context7 (`resolve-library-id` + `query-docs`).
