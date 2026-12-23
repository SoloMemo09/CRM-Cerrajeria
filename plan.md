# Plan de evolución — Cerrajería ALBA v1.0

## Enfoque

El proyecto no se desplegará al público general. El objetivo es convertirlo en un **producto local-first demostrable y presentable para portafolio**:

- Cualquier persona puede clonar el repositorio, configurar la base de datos y levantar el sistema con datos reproducibles.
- El CRM cubre el ciclo completo: cliente → catálogo/inventario → venta/POS → pago simulado → envío → posventa → reportes.
- El código se respalda con pruebas automatizadas, integración continua, seguridad razonable, documentación clara y una demostración grabada.
- La prioridad es la calidad demostrable del proyecto, no la infraestructura de nube ni el despliegue público.

## Estado de partida

Ya existe una base sólida:

- Monorepo con workspaces para backend y frontend.
- API REST en Node.js 22, TypeScript estricto, Express 5, Zod y PostgreSQL.
- Autenticación JWT propia con access/refresh tokens, contraseñas con bcrypt y RBAC.
- Módulos de autenticación, usuarios, productos, categorías, proveedores, pedidos, envíos y pagos simulados.
- Esquema SQL versionado, runner de migraciones/seeds con historial e idempotencia.
- Frontend estático en HTML/CSS/JS vanilla con identidad visual naranja/slate e Inter.
- Documentación OpenAPI, arquitectura C4 y panorama de base de datos.
- Base de desarrollo en Supabase vinculada, esquema y catálogo aplicados, RLS restrictiva activada y administrador inicial promovido.
- 87 pruebas en verde (27 backend y 60 frontend), además de lint, tipos, formato y build.

Brechas principales para un CRM profesional:

- El dashboard administrativo son tarjetas estáticas; no hay métricas reales.
- No existe módulo de clientes, perfil propio ni cambio de contraseña.
- Pedidos y pagos carecen de listado, detalle, filtros y trazabilidad completa.
- El checkout usa `prompt`, `alert` y `confirm`.
- Faltan guardas de sesión/rol en pantallas administrativas.
- El rol `Proveedor` puede modificar cualquier producto y `Ventas` casi no tiene flujo operativo.
- No hay paginación, búsqueda, filtros, estados de carga ni componentes de feedback consistentes.
- No existen auditoría, movimientos de inventario, cancelaciones, rate limiting ni idempotencia de ventas.
- No hay una forma reproducible de levantar el sistema y cargar datos demo para portafolio.

## Principios de trabajo

- Mantener la identidad visual actual: paleta naranja/slate, tipografía Inter y layout existente.
- Conservar el frontend vanilla; no migrar de framework sin una razón concreta.
- Mantener la arquitectura modular `routes → controller → service → repository` y la inyección de dependencias.
- Las reglas de negocio viven en el backend; el frontend solo restringe la navegación.
- Los pagos seguirán siendo simulados: nunca almacenar tarjeta, vencimiento ni CVV.
- Cada fase debe dejar el sistema ejecutable, probado y documentado.
- Las mejoras se desarrollarán con pruebas primero y revisión de seguridad al cerrar la etapa de endurecimiento.

## Fase 0 — Demo local reproducible (tarea `006`)

**Prioridad máxima.**

- Añadir Docker Compose con PostgreSQL 17 local como opción oficial de desarrollo y demo. Supabase queda como alternativa mediante `DATABASE_URL`.
- Crear `npm run demo:seed` y `npm run demo:reset` con datos sintéticos idempotentes y bloqueados en producción.
- Incluir cuentas demo para los cinco roles, entre 20 y 30 productos, pedidos en distintos estados, pagos, envíos y casos de stock bajo.
- Documentar el inicio rápido reproducible en el README y actualizar el estado real del proyecto.
- Enlazar el plan de evolución desde el README.

**Aceptación:** desde un clon limpio se levanta el sistema con datos y se puede iniciar sesión con cada rol.

## Fase 1 — Núcleo CRM y modelo de datos (tarea `007`)

- Definir una matriz RBAC explícita por rol y corregir los privilegios actuales:
  - `Administrador`: configuración, usuarios, catálogo, clientes, pedidos, pagos, reportes.
  - `Empleado`: catálogo, inventario, envíos y consulta operativa.
  - `Ventas`: clientes, POS/ventas, pedidos, pagos y reportes.
  - `Proveedor`: solo lectura de sus productos mediante relación `usuarios.id_proveedor`.
  - `Cliente`: catálogo, compra, pago y su propio historial/perfil.
- Migración `002`:
  - Stock mínimo e imagen opcional en productos.
  - Movimientos de inventario (`VENTA`, `CANCELACIÓN`, `AJUSTE`, `ENTRADA`).
  - Historial de estados de pedido, cancelación y reposición de stock.
  - Campos de envío: transportista, número de guía y fechas.
  - Registro de auditoría para acciones sensibles.
  - Clave de idempotencia para ventas y pagos.
- Nuevos endpoints y servicios:
  - Dashboard con ventas del periodo, pedidos por estado, productos destacados, stock bajo y actividad reciente.
  - Clientes con búsqueda, paginación, estadísticas e historial.
  - Perfil propio, cambio de contraseña y reseteo administrativo.
  - Pedidos con detalle de líneas, pago, envío y filtros.
  - Cancelación transaccional con reposición de stock.
  - Activar/desactivar usuarios sin borrar historial; impedir autoeliminación o quedarse sin administradores.
  - Listado de pagos, envíos y reportes CSV.
  - Venta presencial/POS para el rol `Ventas`.

**Aceptación:** una venta descuenta stock atómicamente, aparece en dashboard y reportes, permite pago y envío, y una cancelación restaura el inventario.

## Fase 2 — Experiencia CRM presentable (tarea `008`)

Manteniendo el stack vanilla y la identidad visual:

- Crear una librería UI interna: toasts, modales accesibles, tablas, formularios, carga, vacío, error y reintento.
- Eliminar `alert`, `confirm`, `prompt` y `contenteditable`.
- Añadir guardas de autenticación y rol en todas las pantallas, logout real contra la API y cabecera dinámica.
- Convertir `admin.html`, `InterfazEmp`, `InterfazVent` e `InterfazProv` en dashboards funcionales.
- Nuevas pantallas: clientes, detalle de pedido, pagos, reportes y perfil.
- Rediseñar el checkout: cantidades, dirección estructurada, resumen, pago y confirmación consultada a la API.
- Añadir búsqueda, filtros, orden y paginación en tablas administrativas.
- Mejorar accesibilidad: foco, contraste, jerarquía de encabezados, labels, estados anunciados y responsive.
- Eliminar elementos decorativos sin función, como el código promocional `TECVI`.

**Aceptación:** todos los flujos críticos se completan desde la interfaz sin diálogos nativos y con feedback claro.

## Fase 3 — Seguridad y confiabilidad (tarea `009`)

- Rate limiting en login, registro y refresh.
- Logs estructurados con request ID, health check real de PostgreSQL y apagado ordenado.
- Rotación de refresh tokens atómica y detección de reutilización.
- Revalidación de usuario activo y rol para operaciones sensibles.
- Límite de body, timeouts de pool, códigos de error estables y manejo correcto de errores de llaves foráneas.
- Ejecutar auditoría de seguridad, `npm audit` y documentar riesgos aceptados: pagos simulados y ausencia de correo real.
- Mantener RLS restrictiva en Supabase y documentar permisos de la base local.

**Aceptación:** no existen hallazgos críticos abiertos en los flujos del sistema y las decisiones de seguridad quedan documentadas.

## Fase 4 — Pruebas E2E e integración continua (tarea `010`)

- Playwright para recorridos críticos:
  - Cliente: registro → compra → pago → historial.
  - Administrador: dashboard → producto → usuario → cancelación/envío.
  - Ventas: POS y consulta de clientes.
  - Pruebas negativas de permisos y accesibilidad con axe.
- Integración contra PostgreSQL real en CI con servicio de GitHub Actions, sin credenciales externas.
- Comando único `npm run verify`: formato, lint, tipos, tests, build y E2E.

**Aceptación:** un pull request no puede integrarse si falla cualquier verificación automática.

## Fase 5 — Cierre de portafolio (tarea `011`)

- README orientado a reclutadores: problema, demo local, capturas/GIF, arquitectura, matriz RBAC, modelo de datos, calidad y limitaciones.
- ADRs breves: frontend vanilla, JWT propio, pagos simulados, RLS y enfoque local-first.
- Actualizar C4, diagrama entidad-relación y Swagger.
- Caso de estudio con retos técnicos y métricas: endpoints, pruebas, transacciones, RBAC.
- Video demo de 2–3 minutos y etiqueta de versión `v1.0.0`.

## Ruta mínima si hay poco tiempo

Para obtener el máximo impacto para portafolio con menor esfuerzo:

1. Fase 0: demo local y datos demo.
2. Dashboard real, módulo de clientes y detalle de pedidos.
3. Checkout y componentes UI sin `alert`/`prompt`/`confirm`.
4. Guardas de rol y corrección de permisos de `Proveedor` y `Ventas`.
5. Playwright de los tres recorridos principales y GitHub Actions.
6. README con capturas/GIF y caso de estudio.

Reportes, auditoría, movimientos de inventario y alcance propio de proveedor pueden quedar como segunda prioridad.

## Fuera de alcance

- Pasarela de pago real o almacenamiento de datos de tarjeta/CVV.
- Supabase Auth si ya existe JWT propio.
- Migración a React, Vue u otro framework sin petición explícita.
- Microservicios, Kubernetes, multiempresa o despliegue público.
- Correo o recuperación de contraseña reales salvo que se conviertan en requisito.
- Aplicaciones móviles nativas.

## Decisiones de arquitectura recomendadas

- **Frontend vanilla:** se mantiene por identidad visual, restricciones del proyecto y valor demostrable.
- **Demo local con Docker + PostgreSQL:** como camino oficial reproducible; Supabase sigue disponible como entorno de desarrollo.
- **Pagos simulados:** se conservan por alcance y seguridad.
- **Seguridad:** autorización en la API, RLS restrictiva en Supabase y credenciales fuera del repositorio.

## Criterio de cierre v1.0

- Un clon limpio levanta el sistema con uno o dos comandos y datos demo.
- Existen recorridos completos para los cinco roles.
- `npm run verify` pasa en verde.
- No hay secretos ni archivos de herramientas personales versionados.
- README, Swagger, arquitectura y caso de estudio describen el proyecto sin depender de conocimiento externo.
