# Base de datos — Panorama y plan de implementación en Supabase

## Objetivo

Documentar el modelo relacional implementado en `backend/db/`, el mecanismo de vinculación con el backend y el plan reproducible para provisionar PostgreSQL en Supabase. El esquema SQL es la fuente de verdad; las credenciales reales nunca se versionan.

Estado de implementación:

- Esquema inicial versionado en `backend/db/migrations/001_init.sql`.
- Catálogo base idempotente en `backend/db/seeds/001_catalog.sql` (sin usuarios ni contraseñas).
- Runner transaccional y con historial en `backend/src/shared/db/migrator.ts` (`schema_migrations`, `schema_seeds`).
- CLI de base de datos en `backend/src/db/cli.ts` y scripts `db:migrate`, `db:seed` y `db:setup`.
- Vinculación en tiempo de ejecución mediante `DATABASE_URL` y `createRuntimeDatabase` en `backend/src/shared/db/database.ts`.
- Base de desarrollo en Supabase vinculada: esquema, catálogo e historial de migraciones/seeds aplicados; `db:setup` verificado sin pendientes.
- Tablas con RLS restrictiva (sin políticas) y permisos de `anon`/`authenticated` revocados; el backend accede por conexión directa como propietario y aplica su RBAC.
- Endpoints de salud y catálogo verificados contra la base remota.

## Panorama general de datos

### Entidades y responsabilidades

| Tabla             | Propósito                            | Claves y restricciones relevantes                                                                                                           |
| ----------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `usuarios`        | Cuentas de acceso y perfiles         | PK `id_usuario`; `correo` único; rol limitado a `Administrador`, `Empleado`, `Ventas`, `Proveedor`, `Cliente`; `password_hash` obligatorio. |
| `refresh_tokens`  | Sesiones renovables y revocación     | FK a `usuarios` con `ON DELETE CASCADE`; `token_hash` único; `expira_en` y `revocado_en`.                                                   |
| `categorias`      | Clasificación del catálogo           | PK `id_categoria`; `nombre` único.                                                                                                          |
| `proveedores`     | Origen de los productos              | PK `id_proveedor`; `correo` único.                                                                                                          |
| `productos`       | Catálogo vendible con inventario     | FKs a categoría/proveedor; `precio >= 0`; `cantidad_stock >= 0`.                                                                            |
| `pedidos`         | Cabecera de cada venta               | FK a usuario; `estado_pedido` en `Pendiente`, `Enviado`, `Entregado`; `total >= 0`.                                                         |
| `detalles_pedido` | Líneas de venta con precio histórico | FK a pedido con `ON DELETE CASCADE`; FK a producto; `cantidad > 0`; `precio_unitario` y `subtotal >= 0`.                                    |
| `envios`          | Seguimiento logístico por pedido     | FK única a pedido con `ON DELETE CASCADE`; `direccion_envio`; `estado_envio` restringido.                                                   |
| `pagos`           | Registro de pago simulado            | FK única a pedido y FK a usuario; `metodo_pago` restringido; `monto >= 0`; `referencia` opcional.                                           |

Reglas adicionales:

- `pagos` no contiene columnas para tarjeta, CVV ni fecha de vencimiento; esos datos se rechazan en la API.
- Los importes usan `NUMERIC(10, 2)` y las cantidades son enteros no negativos.
- Las fechas usan `TIMESTAMPTZ` con `CURRENT_TIMESTAMP` por defecto.
- Los índices cubren refresh tokens por usuario, productos por categoría/proveedor, pedidos por usuario, detalles por pedido y pagos por usuario.

### Modelo entidad-relación

```mermaid
erDiagram
  usuarios ||--o{ refresh_tokens : posee
  usuarios ||--o{ pedidos : realiza
  usuarios ||--o{ pagos : registra
  categorias ||--o{ productos : agrupa
  proveedores ||--o{ productos : suministra
  pedidos ||--|{ detalles_pedido : contiene
  productos ||--o{ detalles_pedido : referencia
  pedidos ||--|| envios : genera
  pedidos ||--o| pagos : registra

  usuarios {
    int id_usuario PK
    string correo UK
    string tipo_usuario
    string password_hash
  }
  refresh_tokens {
    int id_refresh_token PK
    int id_usuario FK
    string token_hash UK
    timestamptz expira_en
    timestamptz revocado_en
  }
  categorias {
    int id_categoria PK
    string nombre UK
  }
  proveedores {
    int id_proveedor PK
    string nombre
    string correo UK
  }
  productos {
    int id_producto PK
    string nombre
    numeric precio
    int cantidad_stock
    int id_categoria FK
    int id_proveedor FK
  }
  pedidos {
    int id_pedido PK
    int id_usuario FK
    string estado_pedido
    numeric total
  }
  detalles_pedido {
    int id_detalle PK
    int id_pedido FK
    int id_producto FK
    int cantidad
    numeric precio_unitario
    numeric subtotal
  }
  envios {
    int id_envio PK
    int id_pedido FK
    string direccion_envio
    string estado_envio
  }
  pagos {
    int id_pago PK
    int id_pedido FK
    int id_usuario FK
    string metodo_pago
    string referencia
    numeric monto
  }
```

### Datos iniciales

El seed crea 9 categorías, 3 proveedores y 5 productos representativos. Es idempotente: puede aplicarse más de una vez sin duplicar filas. No crea usuarios ni credenciales.

## Vinculación del backend con la base de datos

1. `backend/src/config/env.ts` carga `backend/.env` con `dotenv` y valida `DATABASE_URL` y los secretos con Zod.
2. `backend/src/server.ts` llama a `createRuntimeDatabase(env.DATABASE_URL)`.
3. `createRuntimeDatabase` crea un `Pool` de `pg` y expone la interfaz `Database` (consultas y transacciones).
4. Si `DATABASE_URL` no está configurada, las operaciones de datos responden con error de servicio no disponible.
5. El frontend nunca se conecta a PostgreSQL ni maneja claves de Supabase; solo consume la API con JWT propios.

## Herramientas de migración y seed

Los archivos SQL se descubren ordenados por nombre y se ejecutan dentro de una transacción. Cada archivo aplicado se registra en `schema_migrations` o `schema_seeds`; las siguientes ejecuciones lo omiten.

```bash
# Aplica migraciones pendientes
npm run db:migrate

# Aplica seeds pendientes (requiere migraciones)
npm run db:seed

# Migraciones + seeds
npm run db:setup
```

Los runners están implementados en `backend/src/shared/db/migrator.ts` y se prueban con `pg-mem` en `backend/tests/integration/db-runner.test.ts` (incluida la idempotencia).

## Plan de implementación en Supabase

### 1. Crear el proyecto

1. Crear un proyecto en Supabase con una contraseña robusta para PostgreSQL.
2. Guardar la región y el identificador del proyecto; no versionar la contraseña.
3. Ubicar la cadena de conexión en **Connect → Postgres connection string**. Para ejecutar migraciones usar la conexión directa o el session pooler; agregar `?sslmode=require`.

### 2. Configurar variables del backend

Copiar `backend/.env.example` a `backend/.env` y completar:

```dotenv
DATABASE_URL=postgresql://USUARIO:PASSWORD@HOST:PUERTO/postgres?sslmode=require
JWT_ACCESS_SECRET=<secreto-largo-y-aleatorio>
JWT_REFRESH_SECRET=<secreto-distinto-y-aleatorio>
```

Mantener `CORS_ORIGIN=http://localhost:3001` en local y cambiar solo cuando exista un dominio de despliegue. `backend/.env` está ignorado por Git.

### 3. Aplicar esquema y catálogo

```bash
npm run db:setup
```

Resultado esperado: `001_init.sql` y `001_catalog.sql` aplicados una vez. Si se usan las credenciales de Supabase desde otro entorno, también pueden ejecutarse ambos archivos manualmente en el SQL Editor en ese orden.

### 4. Crear el primer administrador

El seed no incluye usuarios. Flujo seguro:

1. Registrar una cuenta con `POST /api/registro` (queda con rol `Cliente`).
2. Promoverla desde SQL Editor o `psql`:

```sql
UPDATE usuarios
SET tipo_usuario = 'Administrador'
WHERE correo = 'admin@tu-dominio.com'
RETURNING id_usuario, correo, tipo_usuario;
```

3. Iniciar sesión de nuevo para obtener un access token con el rol actualizado y crear el resto de usuarios desde la API.

### 5. Verificar la conexión

- `npm run dev:api` debe iniciar sin errores y responder `GET /api/health`.
- Consultar `schema_migrations`, `schema_seeds`, `categorias`, `proveedores`, `productos` y `usuarios` desde SQL Editor.
- Probar registro, login, refresh, CRUD de catálogo, venta, envío y pago simulado.
- Ejecutar la verificación automática del repositorio: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`.

### 6. Seguridad y operación

- No exponer `DATABASE_URL` ni claves `service_role` en el frontend; no se usa el SDK de Supabase en el navegador.
- Mantener TLS (`sslmode=require`) y usar preferentemente un usuario/rol de base de datos con privilegios mínimos sobre el esquema.
- Las conexiones directas del backend no dependen de RLS de Supabase; la autorización se aplica en la API (RBAC + JWT). No abrir acceso directo anónimo a tablas.
- Configurar backups y monitoreo desde Supabase antes de producción.
- Las migraciones son incrementales: no editar un archivo ya aplicado; crear `002_...sql` con el siguiente cambio. Ante un fallo, el runner revierte la transacción y no registra el archivo.
- No almacenar datos reales de tarjetas: los pagos del sistema son simulados por diseño.

## Lista de verificación de cierre

- [x] Proyecto Supabase vinculado y `DATABASE_URL` configurada en `backend/.env`.
- [x] `npm run db:setup` ejecutado contra Supabase sin errores (migración y seed omitidos por historial).
- [x] Primer administrador promovido en la base de desarrollo.
- [ ] Flujos de compra, historial, envío y pago simulado validados contra la base remota.
- [ ] Secretos JWT propios configurados y `CORS_ORIGIN` ajustado al entorno.
- [ ] Backups y monitoreo de Supabase activos antes de producción.

> La ejecución remota de esta lista requiere las credenciales del proyecto Supabase; no pueden obtenerse ni almacenarse en el repositorio.
