# Arquitectura — Cerrajería ALBA

La organización del repositorio sigue el **Modelo C4** (Contexto, Contenedores, Componentes y Código) para separar responsabilidades y evitar duplicidad de archivos.

- [Nivel 1 — Contexto](c1-context.md)
- [Nivel 2 — Contenedores](c2-containers.md)
- [Nivel 3 — Componentes](c3-components.md)
- [Nivel 4 — Código](c4-code.md)

## Estructura del repositorio

```text
.
├── frontend/                 # Aplicación web estática (HTML/CSS/JS vanilla)
│   ├── *.html                # 28 pantallas existentes
│   ├── css/styles.css        # Identidad visual (naranja/slate, Inter)
│   ├── js/                   # app.js, lib/ y pages/ (cliente API y sesión)
│   └── img/                  # Assets visuales
├── backend/                  # API REST (Node 22 + TypeScript + Express 5)
│   ├── src/
│   │   ├── server.ts         # Bootstrap del servidor
│   │   ├── app.ts            # Composition root de Express
│   │   ├── config/           # env (Zod), auth y Swagger/OpenAPI
│   │   ├── shared/           # Infraestructura transversal
│   │   └── modules/          # Módulos de dominio (SOLID)
│   ├── db/
│   │   ├── migrations/       # Esquema SQL versionado
│   │   └── seeds/            # Catálogo base sin credenciales
│   └── tests/                # Unitarias e integración (Vitest)
├── docs/
│   ├── architecture/         # Documentación C4
│   ├── database/             # Panorama y plan de Supabase
│   └── capturas/             # Capturas de referencia visual
├── Features/                 # Tareas del proyecto
├── AGENTS.md                 # Guía para agentes
└── opencode.json             # Configuración de OpenCode (MCP Context7)
```

## Principios

- **Una sola fuente de verdad por capa:** frontend en `frontend/`, API en `backend/`, SQL en `backend/db/`.
- **C4 para ubicar archivos:** cada nivel de documento describe dónde vive su responsabilidad.
- **SOLID en backend:** módulos por dominio con capas `routes → controller → service → repository` e inversión de dependencias.
- **Seguridad desde el diseño:** contraseñas con hash, JWT propio, RBAC, sin almacenar datos de tarjeta/CVV y CORS restringido.
- **Sin legado duplicado:** la migración se completó y las implementaciones antiguas fueron eliminadas del árbol.
