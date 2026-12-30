# DB_ARCHITECTURE_CODE_QUALITY_REPORT.md — Base de Datos, Arquitectura y Calidad de Código

**Fecha:** 2026-12-30  
**URL de Referencia:** `https://liveluxury-beta-81435484397.us-east1.run.app/#room`  
**Migración Creada:** [001_roles_indexes_rls.sql](packages/database/migrations/001_roles_indexes_rls.sql) (+ rollback [001_roles_indexes_rls.down.sql](packages/database/migrations/001_roles_indexes_rls.down.sql))

---

## 1. Arquitectura de Software y Métricas Reales del Código

```mermaid
flowchart TB
  FE["platform_showcase.html / index.html (51,738 líneas, 3,211 KB)"] --> HTTP["apps/api/src/main.ts (13,820 líneas, 674 KB)"]
  HTTP --> CTRL["17 Controladores + Motores de Dominio (apps/api/src/*)"]
  CTRL --> DB["packages/database (schema.sql: 26 tablas + migrations/001)"]
  CTRL --> AI["apps/ai-service (Python FastAPI, 5/5 tests)"]
```

- **Lenguajes y Frameworks:** TypeScript sobre Node.js `>=20` (`--experimental-strip-types`), HTTP nativo `node:http` (0 dependencias npm externas en `package.json`), SPA HTML5 + Tailwind CSS + Vanilla JS, y Python FastAPI en `apps/ai-service`.
- **Deuda Técnica de Mantenibilidad (Medida):**
  - **ALTO:** `apps/api/src/main.ts` (`13,820` líneas, `674 KB`) y `platform_showcase.html` (`51,738` líneas, `3,211 KB`) son monolitos difíciles de mantener y revisar.
  - **ALTO:** Duplicidad de almacenes en memoria entre `AuthService` y `UserManagementEngine` hasta conectar una única capa de persistencia PostgreSQL.

---

## 2. Base de Datos (`packages/database/schema.sql`) y Diagrama Entidad-Relación

El esquema PostgreSQL real define **26 tablas** con claves primarias, claves foráneas (`ON DELETE RESTRICT` / `CASCADE` / `SET NULL`), restricciones `CHECK` e índices:

```mermaid
erDiagram
  users ||--o| creator_profiles : "tiene perfil"
  users ||--o| wallets : "posee saldo"
  users ||--o{ studios : "es propietario"
  studios ||--o{ studio_model_relationships : "vincula"
  users ||--o{ studio_model_relationships : "modelo"
  wallets ||--o{ ledger_transactions : "origen/destino"
  users ||--o{ rooms : "transmite"
  rooms ||--o{ room_moderators : "modera"
  users ||--o{ settlements : "liquida"
  users ||--o{ infractions : "registra"
  users ||--o{ audit_logs : "audita"
```

- **Inventario de 26 Tablas Reales:** `users`, `studios`, `creator_profiles`, `studio_model_relationships`, `studio_monitors`, `monitor_assignments`, `supervised_support_sessions`, `wallets`, `ledger_transactions`, `verifications`, `media_assets`, `rooms`, `room_moderators`, `room_restrictions`, `token_packages`, `discount_campaigns`, `subscription_plans`, `user_subscriptions`, `settlements`, `infractions`, `infraction_appeals`, `audit_logs`, `user_translation_preferences`, `model_broadcast_configs`, `model_tags`, `vip_reload_statuses`.
- **Corrección Aplicada (Migración `001_roles_indexes_rls.sql`):**
  1. Amplía `users_role_check` para incluir `MODERATOR` y `SUPER_ADMIN` (antes ausentes en `schema.sql`).
  2. Añade 5 índices (`idx_settlements_studio_id`, `idx_settlements_model_user_id`, `idx_user_subscriptions_viewer`, `idx_infractions_target`, `idx_media_assets_owner`).
  3. Habilita **Row Level Security (RLS)** base en `wallets` y `studio_model_relationships` mediante `app.current_user_id`, `app.current_studio_id` y `app.current_role`, con script reversible `.down.sql`.

---

## 3. Cobertura Real de Pruebas y Regresión

- **Cobertura Medida (`--experimental-test-coverage` en Auth, Ledger y DB Repositorios, `22/22` PASS):**
  - Total conjunto: **`78.11%`** líneas, **`77.45%`** ramas, **`84.42%`** funciones.
  - `auth-controller.ts`: `100.00%` líneas | `auth-service.ts`: `91.13%` líneas | `password.ts`: `92.59%` líneas | `postgres-kyc-repository.ts`: `94.29%` líneas | `postgres-ledger-repository.ts`: `94.81%` líneas | `ledger-engine.ts`: `76.13%` líneas.
- **Regresión Completa Node.js (`npm test` tras última edición):** `1851/1851` **PASS** en `147` suites (`0` fallos, `0` omitidas, `23.34s`).

---

## 4. Recomendaciones Priorizadas

1. **Modularizar `apps/api/src/main.ts` (`13,820` líneas)** extrayendo routers por dominio (`routes/*.ts`) de forma incremental con pruebas de regresión.
2. **Modularizar `platform_showcase.html` (`51,738` líneas)** con bundler Vite/TypeScript post-beta.
3. **Aplicar `001_roles_indexes_rls.sql` en PostgreSQL de staging** al aprovisionar la instancia administrada y unificar `AuthService` + `UserManagementEngine` sobre el repositorio SQL.
