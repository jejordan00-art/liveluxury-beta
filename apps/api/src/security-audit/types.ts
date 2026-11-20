/**
 * apps/api/src/security-audit/types.ts
 * Contratos y tipos para auditoría integral de seguridad, rendimiento y QA - Fase 23.A
 */

export interface SecurityHeaderAuditResult {
  score: number; // 0 a 100
  passed: boolean;
  missingHeaders: string[];
  recommendations: string[];
  analyzedHeaders: Record<string, string>;
}

export type ThreatType = 'XSS' | 'SQLI' | 'PROMPT_INJECTION' | 'CONTROL_CHARS';

export interface ContentSanitizationResult {
  original: string;
  sanitized: string;
  hasThreat: boolean;
  threatTypes: ThreatType[];
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitCheckResult {
  allowed: boolean;
  remaining: number;
  resetTime: number; // timestamp en milisegundos
  clientIp: string;
  endpoint: string;
}

export type PerformanceHealthStatus = 'OPTIMAL' | 'ACCEPTABLE' | 'DEGRADED';

export interface PerformanceBudgetMetrics {
  ttfbMs: number;
  lcpMs: number;
  clsScore: number;
  webrtcLatencyMs: number;
}

export interface PerformanceBudgetAudit {
  ttfbMs: number;
  lcpMs: number;
  clsScore: number;
  webrtcLatencyMs: number;
  overallStatus: PerformanceHealthStatus;
  violations: string[];
}

export type ComplianceOverallStatus = 'COMPLIANT' | 'NEEDS_ATTENTION' | 'NON_COMPLIANT';

export interface ComprehensiveSecurityReport {
  timestamp: string;
  headerSecurity: SecurityHeaderAuditResult;
  rateLimiterStatus: {
    activeWindows: number;
    totalBlockedAttempts: number;
  };
  performanceBudget: PerformanceBudgetAudit;
  complianceStatus: ComplianceOverallStatus;
}
