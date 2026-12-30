# 06 — Configuración DNS (SPF, DKIM, DMARC)

**Estado actual de DNS:** **NO CONFIGURADO / BLOCKED** (no se modificó ningún DNS real ni se verificó propiedad de dominio).

## Registros Requeridos antes de Activar Envíos Reales
| Tipo | Nombre / Host | Valor (según proveedor aprobado) | Propósito |
|---|---|---|---|
| `TXT` | `mail.<DOMINIO_OFICIAL>` | `v=spf1 include:<SPF_PROVEEDOR> -all` | Autorizar únicamente servidores del proveedor |
| `CNAME` / `TXT` | `<SELECTOR>._domainkey.mail.<DOMINIO_OFICIAL>` | `<CLAVE_PUBLICA_DKIM_PROVEEDOR>` | Firma criptográfica DKIM |
| `TXT` | `_dmarc.<DOMINIO_OFICIAL>` | `v=DMARC1; p=quarantine; rua=mailto:<POSTMASTER>` | Política DMARC y reportes de abuso |
| `MX` | `mail.<DOMINIO_OFICIAL>` | `<RETURN_PATH_PROVEEDOR>` | Gestión de rebotes (Return-Path) |

- **Separación de tráfico:** Usar subdominio distinto para transaccional (`mail.`) vs comunicaciones opcionales/promocionales.
