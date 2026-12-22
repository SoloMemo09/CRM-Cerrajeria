# C4 Nivel 1 — Contexto del sistema

Cerrajería ALBA es un sistema para una tienda y su gestión interna: catálogo de productos (llaves, controles, carcasas, chips, etc.), carrito, pedidos, envíos, pagos simulados, usuarios y proveedores.

```mermaid
flowchart LR
  cliente[Cliente] --> sistema[Sistema Cerrajería ALBA]
  admin[Administrador] --> sistema
  empleado[Empleado] --> sistema
  ventas[Área de Ventas] --> sistema
  proveedor[Proveedor] --> sistema
  sistema --> supabase[(PostgreSQL en Supabase)]
```

## Personas y roles

| Actor          | Necesidad principal                                                        |
| -------------- | -------------------------------------------------------------------------- |
| Cliente        | Explorar el catálogo, gestionar carrito, comprar y consultar su historial. |
| Administrador  | Gestionar usuarios, productos, categorías, proveedores y pedidos.          |
| Empleado       | Editar productos y revisar el historial de pedidos.                        |
| Área de Ventas | Consultar stock y revisar pedidos.                                         |
| Proveedor      | Gestionar sus productos y revisar el historial.                            |

> Los nombres de rol deben unificarse en la implementación (hoy el legado usa `Ventas`/`Área de ventas` y `cliente`/`Cliente` de forma inconsistente).

## Sistemas externos

- **PostgreSQL en Supabase:** persistencia principal; acceso mediante SQL versionado (migraciones y seeds).
- **Pasarela de pagos:** no se integra por decisión de alcance; los pagos serán simulados y nunca se almacenarán datos sensibles de tarjeta.
- **Swagger UI:** documentación de la API dentro del contenedor backend (`/api-docs`).
