# C4 Nivel 4 — Código

## Anatomía de un módulo backend

Cada módulo en `backend/src/modules/<modulo>/` replica esta estructura:

```text
modules/<modulo>/
├── <modulo>.routes.ts       # Express Router + validación Zod
├── <modulo>.controller.ts   # Traduce HTTP ↔ casos de uso (sin SQL)
├── <modulo>.service.ts      # Reglas de negocio; depende de interfaces
├── <modulo>.repository.ts   # Implementación SQL con PostgreSQL
├── <modulo>.schema.ts       # Esquemas Zod de entrada/salida
└── <modulo>.types.ts        # DTOs, interfaces y tipos del dominio
```

### Flujo de una petición

```text
HTTP → routes → middleware (auth/rol/Zod) → controller → service → repository → PostgreSQL
```

- `routes` no contiene lógica: solo declara endpoints y middlewares (auth, rol y Zod).
- `controller` traduce HTTP ↔ casos de uso; no contiene SQL.
- `service` concentra reglas de negocio y transacciones; no conoce Express.
- `repository` encapsula SQL; devuelve tipos de dominio.
- Los errores viajan al manejador global en `shared/middleware/`.

## Aplicación de SOLID

| Principio                         | Aplicación concreta                                                                                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S** — Responsabilidad única     | Un archivo por responsabilidad (route, controller, service, repository, schema).                                                                     |
| **O** — Abierto/cerrado           | Se agregan módulos/casos de uso nuevos sin modificar los existentes; los middlewares se extienden por composición.                                   |
| **L** — Sustitución de Liskov     | Los repositorios implementan el contrato definido en `<modulo>.types.ts`; cualquier implementación (PostgreSQL, memoria en tests) es intercambiable. |
| **I** — Segregación de interfaces | Contratos de repositorio pequeños y por caso de uso, no una interfaz genérica gigante.                                                               |
| **D** — Inversión de dependencias | `service` depende de una interfaz de repositorio; `app.ts`/`server.ts` inyecta la implementación concreta.                                           |

## Reglas de estilo

- TypeScript estricto (`strict`, `noUncheckedIndexedAccess`); ESM con extensión `.js` en imports relativos.
- Nombres de archivos en `kebab-case`; módulos y carpetas en inglés.
- Sin `any` implícito; tipos explícitos en contratos públicos.
- SQL parametrizado (`$1`, `$2`, ...); nunca concatenar entrada de usuario.
- No importar archivos internos de otro módulo; exponer servicios públicos si hay comunicación.
- Los tests unitarios viven en `backend/tests/unit/` y los de integración en `backend/tests/integration/`.
- El esquema SQL vive en `backend/db/migrations/` y los datos de ejemplo en `backend/db/seeds/`.

## Composition root

- `backend/src/app.ts`: construye la aplicación Express y monta middlewares/rutas.
- `backend/src/server.ts`: lee la configuración (`env.ts`) y levanta el puerto.
- Las dependencias concretas (pool de PostgreSQL, repositorios) se inyectan aquí, no en los módulos.
