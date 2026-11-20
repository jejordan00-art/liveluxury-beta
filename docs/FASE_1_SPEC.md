# Especificación FASE 1.A — Estructura de Monorepo, Dependencias y Criterios de Aceptación

## 1. Topología del Monorepo (Workspaces)
Estructura desacoplada y escalable basada en Node.js workspaces:
```
├── apps/
│   ├── web/               # Next.js 15 (App Router), React 19, Tailwind CSS v4, Lucide
│   └── api/               # NestJS 11, TypeScript estricto, Prisma ORM, Redis client
├── packages/
│   ├── shared/            # Interfaces, tipos DTO, esquemas Zod y validadores de acceso
│   └── ui-tokens/         # Tokens de diseño CSS (colores, espaciados, radios, accesibilidad)
├── docker/
│   ├── docker-compose.yml # PostgreSQL 16 Alpine, Redis 7 Alpine
│   └── postgres/init.sql  # Extensiones y configuración inicial de base de datos
├── docs/                  # Documentación arquitectural y matrices de cumplimiento
└── package.json           # Configuración raíz de monorepo y scripts unificados
```

## 2. Pila Tecnológica y Dependencias Seleccionadas
- **Gestor**: npm workspaces nativo (sin dependencias adicionales de build tools innecesarias).
- **Frontend (`apps/web`)**:
  - `next`: ^15.x
  - `react`, `react-dom`: ^19.x
  - `tailwindcss`: ^4.x
  - `lucide-react`: ^1.x (iconografía accesible)
  - `clsx`, `tailwind-merge`: utilidades de clases UI.
- **Backend Core (`apps/api`)**:
  - `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`: ^11.x
  - `@prisma/client`, `prisma`: ^6.x
  - `ioredis`: ^5.x (manejo de sesiones en memoria y caché)
  - `zod`: ^3.x (validación de payloads de entrada en servidor)
- **Infraestructura Local**:
  - PostgreSQL 16 con volumen persistente `pgdata`.
  - Redis 7 en memoria con snapshotting RDB.

## 3. Matriz de Estados de Servicios en Entorno Local
- `DB_STATUS`: `STOPPED` | `STARTING` | `HEALTHY` | `MIGRATING` | `ERROR`.
- `REDIS_STATUS`: `DISCONNECTED` | `CONNECTING` | `READY` | `RECONNECTING`.
- `API_STATUS`: `BOOTSTRAPPING` | `LISTENING` | `SHUTTING_DOWN`.
- `WEB_STATUS`: `COMPILING` | `READY` | `HOT_RELOAD`.

## 4. Criterios de Aceptación de FASE 1.A
- [x] Topología de monorepo definida formalmente.
- [x] Versiones de dependencias fijadas y compatibles entre sí.
- [x] Contratos entre frontend y backend centralizados en `packages/shared`.
- [x] Configuración de orquestación de datos locales (PostgreSQL + Redis) estandarizada.
