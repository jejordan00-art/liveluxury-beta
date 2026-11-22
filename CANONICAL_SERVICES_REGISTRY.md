# Canonical Services Registry (Single Source of Truth) 31.0

## Registro Maestro de Servicios Canónicos
1. **Canonical Identity & Access Control (`svc-identity-auth`):**
   - Motor Canónico: `AuthEngine`
   - Alias Compatibles: `UsersEngine`, `IdentityShieldEngine`
   - Interfaces: `authenticateUser`, `verifyToken`, `enforceRBAC`, `evaluateAgeRestriction`

2. **Canonical Ledger & Financial Operations (`svc-financial-core`):**
   - Motor Canónico: `LedgerEngine`
   - Alias Compatibles: `FaucetEngine`, `GlobalPaymentsEngine`, `FinancialRiskEngine`
   - Interfaces: `executeTransaction`, `reconcileLedger`, `verifyWalletBalance`, `transferTokens`

3. **Canonical Live Streaming & Broadcast Orchestrator (`svc-streaming-broadcast`):**
   - Motor Canónico: `StreamingEngine`
   - Alias Compatibles: `ObsEngine`, `MobileEngine`, `XREngine`
   - Interfaces: `startStreamSession`, `terminateStreamSession`, `negotiateWebRTC`, `switchQualityProfile`

4. **Canonical Creator, Studio & Agency Registry (`svc-creator-organization`):**
   - Motor Canónico: `CreatorOSEngine`
   - Alias Compatibles: `CreatorsEngine`, `StudiosEngine`, `AgencyTalentEngine`
   - Interfaces: `getCreatorProfile`, `manageContractAgreement`, `updateTipMenu`, `getStudioOverview`

5. **Canonical AI & Multi-Agent Orchestration Engine (`svc-ai-orchestration`):**
   - Motor Canónico: `AIEnterpriseEngine`
   - Alias Compatibles: `AIEngine`, `AICopilotEngine`, `AIAnalyticsEngine`
   - Interfaces: `evaluateApprovalGate`, `dispatchAgentTask`, `queryRAGManual`, `auditAgentSafety`

6. **Canonical Real-Time Event Bus & Communication Hub (`svc-communication-eventbus`):**
   - Motor Canónico: `CommunicationEngine`
   - Alias Compatibles: `ChatEngine`, `I18nEngine`
   - Interfaces: `publishEvent`, `subscribeChannel`, `broadcastRoomMessage`, `translateRealtime`

7. **Canonical Compliance & Data Governance Vault (`svc-compliance-governance`):**
   - Motor Canónico: `DataGovernanceEngine`
   - Alias Compatibles: `ComplianceEngine`, `TrustSafetyEngine`, `SecurityAuditEngine`
   - Interfaces: `record2257Manifest`, `executeDataSubjectRequest`, `applyGeoblockRule`, `enforceConsentRecord`
