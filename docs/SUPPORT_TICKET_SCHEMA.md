# Esquema Canónico de Tickets de Soporte

Campos persistidos en `CustomerSupportCenterEngine`:
- `ticketId`, `userId`, `accountType` (`VIEWER | CREATOR | STUDIO | AGENCY`), `studioId`, `category` (24 categorías), `subject`, `description`, `language`, `priority` (`P0..P3`), `status` (11 estados), `department`, `assignedAgentId`, `isConfidentialCreatorReport`, `isCriticalSafetyCase`, `messages[]`, `attachments[]` (SHA-256), `transitionHistory[]`, `handoffSummary`, `financialRef` (sandbox), `satisfactionSurvey` (voluntaria) e `isSyntheticTestData`.
