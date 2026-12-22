# C4 Nivel 2 — Contenedores

```mermaid
flowchart LR
  usuario[Navegador del usuario] -->|HTTP| web[Frontend estático]
  web -->|fetch /api/*| api[Backend API]
  api -->|SQL| db[(PostgreSQL / Supabase)]
  api --> docs[Swagger UI /api-docs]
```

## Contenedores

| Contenedor        | Ubicación                            | Tecnología                             | Responsabilidad                                                        | Puerto local    |
| ----------------- | ------------------------------------ | -------------------------------------- | ---------------------------------------------------------------------- | --------------- |
| Frontend          | `frontend/`                          | HTML, CSS y JavaScript vanilla         | Pantallas de tienda y paneles por rol; consume la API con `fetch`.     | `3001`          |
| Backend API       | `backend/`                           | Node.js 22, TypeScript, Express 5, Zod | Autenticación JWT, RBAC, reglas de negocio, acceso a datos y OpenAPI.  | `3000`          |
| Base de datos     | Supabase (remoto) o PostgreSQL local | PostgreSQL + SQL                       | Persistencia de usuarios, catálogo, pedidos, envíos y pagos simulados. | —               |
| Documentación API | `backend/src/config/swagger.ts`      | Swagger UI                             | Referencia interactiva de los endpoints.                               | `3000/api-docs` |

## Flujos principales

1. **Tienda:** el frontend consulta `GET /api/productos`, arma el carrito en el cliente y al confirmar envía la compra a la API.
2. **Auth:** la API emite access y refresh tokens JWT propios; el frontend los adjunta en `Authorization: Bearer ...`.
3. **Gestión:** cada rol accede a su panel; la API aplica autorización por rol (RBAC) en cada endpoint.
4. **Pagos:** se registra un pago simulado asociado a un pedido; no se guarda número de tarjeta, vencimiento ni CVV.

## Decisiones de entorno

- Desarrollo local primero; estrategia de producción pendiente.
- Variables sensibles solo en `backend/.env` (ver `backend/.env.example`).
- Frontend en `frontend/` sirve el contenido estático; no hay copia duplicada en el backend.
- Las migraciones y seeds viven en `backend/db/` y se aplican con `npm run db:setup`; el plan y panorama están en [`docs/database/README.md`](../database/README.md).
- La implementación legada fue retirada tras completar y verificar la migración.
