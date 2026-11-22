# Database Entity Relationship Documentation 31.0

```mermaid
erDiagram
    USER ||--o{ WALLET : owns
    USER ||--o{ KYC_RECORD : verifies
    USER ||--o{ STREAM_SESSION : broadcasts
    USER ||--o{ CONTRACT : signs
    WALLET ||--o{ LEDGER_TRANSACTION : transacts
    STUDIO ||--o{ CONTRACT : establishes
    STUDIO ||--o{ CREATOR_PROFILE : manages
    STREAM_SESSION ||--o{ CHAT_MESSAGE : contains
    STREAM_SESSION ||--o{ TIP_EVENT : receives
```
