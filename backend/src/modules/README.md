# Modulos de dominio

Cada carpeta representa un modulo de dominio. Al implementarlo debe seguir esta convencion:

- `<modulo>.routes.ts`: declara endpoints sobre `express.Router` y monta validacion Zod.
- `<modulo>.controller.ts`: traduce HTTP a casos de uso; no contiene SQL.
- `<modulo>.service.ts`: logica de aplicacion y reglas de negocio.
- `<modulo>.repository.ts`: acceso a datos con PostgreSQL; implementa el contrato del modulo.
- `<modulo>.schema.ts`: esquemas Zod (entrada/salida).
- `<modulo>.types.ts`: tipos, DTOs e interfaces del modulo.

Reglas SOLID:

- Un archivo tiene una unica responsabilidad.
- El servicio depende de interfaces del repositorio, nunca de `pg` directamente.
- Los modulos no importan archivos internos de otros modulos; se comunican por servicios expuestos.
- El composition root (`src/app.ts` y `src/server.ts`) inyecta las implementaciones concretas.

El detalle completo esta en `docs/architecture/c4-code.md`.
