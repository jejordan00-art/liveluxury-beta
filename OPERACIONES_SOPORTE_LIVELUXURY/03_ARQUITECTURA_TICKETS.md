# 03 — Arquitectura del Sistema de Tickets

- **Modelo `SupportTicketRecord`:** `ticketId`, `requesterId`, `requesterRole`, `studioId`, `category`, `subject`, `description`, `priority` (`LOW`, `NORMAL`, `HIGH`, `CRITICAL`), `status` (`OPEN`, `IN_PROGRESS`, `WAITING_USER`, `ESCALATED`, `RESOLVED`, `CLOSED`), `assigneeId`, `replies`, `internalNotes`, `attachments`, `createdAtMs`, `firstResponseAtMs`, `resolvedAtMs`, `updatedAt`.
- **Aislamiento:** Un usuario únicamente consulta sus propios tickets (`403 FORBIDDEN_FOREIGN_TICKET` para terceros) y sus adjuntos (`getAttachment`).
