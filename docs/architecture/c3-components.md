# C4 Nivel 3 — Componentes

## Backend API

```mermaid
flowchart TB
  subgraph API[Backend API]
    App[app.ts / server.ts] --> Config[config: env, auth, swagger]
    App --> Shared[shared: db, middleware, errors, security, types, utils]
    App --> Auth[modules/auth]
    App --> Users[modules/users]
    App --> Catalog[modules/products, categories, suppliers]
    App --> Sales[modules/orders, shipments, payments]
  end
  Shared --> DB[(PostgreSQL)]
  Auth --> DB
  Users --> DB
  Catalog --> DB
  Sales --> DB
```

### Componentes transversales (`backend/src/shared/`)

| Carpeta              | Responsabilidad                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `shared/db/`         | Pool de conexión PostgreSQL (`pg`) y transacciones SQL.                                     |
| `shared/errors/`     | Errores de dominio y aplicación tipados (`AppError`, validación, no encontrado, conflicto). |
| `shared/middleware/` | Autenticación JWT, autorización por rol, validación Zod y manejador global de errores.      |
| `shared/security/`   | Firma/verificación de JWT y hash/verificación de contraseñas.                               |
| `shared/types/`      | Tipos globales compartidos (`Request` autenticado, paginación).                             |
| `shared/utils/`      | Utilidades sin estado (fechas, códigos, etc.).                                              |

### Módulos de dominio (`backend/src/modules/`)

| Módulo       | Responsabilidad                                                         | Datos que administra               |
| ------------ | ----------------------------------------------------------------------- | ---------------------------------- |
| `auth`       | Registro, login, refresh y logout; hash de contraseñas; emisión de JWT. | `usuarios` (credenciales y tokens) |
| `users`      | CRUD y perfiles de usuarios; gestión de roles.                          | `usuarios`                         |
| `products`   | CRUD y consulta de productos con categoría y proveedor.                 | `productos`                        |
| `categories` | CRUD de categorías.                                                     | `categorias`                       |
| `suppliers`  | CRUD de proveedores.                                                    | `proveedores`                      |
| `orders`     | Registro transaccional de pedidos y detalles; descuento de stock.       | `pedidos`, `detalles_pedido`       |
| `shipments`  | Estados y seguimiento de envíos.                                        | `envios`                           |
| `payments`   | Registro de pagos simulados vinculados a un pedido.                     | `pagos`                            |

## Frontend (`frontend/`)

| Componente          | Ubicación                                                                                                                                                                         | Responsabilidad                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Pantallas de tienda | `frontend/*.html` (`index.html`, categorías, `carrito.html`, `validar_pago.html`, `confirmacion.html`, `historial.html`)                                                          | Experiencia de compra.                                        |
| Pantallas de acceso | `login.html`, `registro.html`                                                                                                                                                     | Autenticación.                                                |
| Paneles por rol     | `admin.html`, `Alta-productos.html`, `editar_prod.html`, `gestionar_usuarios.html`, `proveedores.html`, `categorias.html`, `stock.html`, `historial_admin.html`, `Interfaz*.html` | Gestión interna.                                              |
| Estilos             | `frontend/css/styles.css`                                                                                                                                                         | Identidad visual compartida (paleta, componentes, tarjetas).  |
| Lógica de cliente   | `frontend/js/`                                                                                                                                                                    | Layout, carrito local, sesión JWT y cliente API centralizado. |
| Recursos            | `frontend/img/`                                                                                                                                                                   | Imágenes del catálogo y banners.                              |

> Las pantallas ya usan `frontend/js/config.js` y `apiRequest`; no hay URLs de API hardcodeadas fuera de la configuración.
