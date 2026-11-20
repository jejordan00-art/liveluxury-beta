/**
 * apps/api/src/security-audit/security-audit-engine.ts
 * Motor de auditoría de seguridad, defensa en profundidad y presupuestos de rendimiento - Fase 23.A
 */

import type {
  ComplianceOverallStatus,
  ComprehensiveSecurityReport,
  ContentSanitizationResult,
  PerformanceBudgetAudit,
  PerformanceBudgetMetrics,
  PerformanceHealthStatus,
  RateLimitCheckResult,
  RateLimitConfig,
  SecurityHeaderAuditResult,
  ThreatType,
} from './types.ts';

interface RateLimitBucket {
  count: number;
  windowStart: number;
}

export class SecurityAuditEngine {
  private rateLimitBuckets = new Map<string, RateLimitBucket>();
  private totalBlockedAttempts = 0;

  /**
   * Audita las cabeceras de protección HTTP conforme a estándares de seguridad web modernos.
   */
  public auditSecurityHeaders(headers: Record<string, string>): SecurityHeaderAuditResult {
    const normalized: Record<string, string> = {};
    for (const [k, v] of Object.entries(headers)) {
      normalized[k.toLowerCase()] = v;
    }

    const missingHeaders: string[] = [];
    const recommendations: string[] = [];
    let score = 0;

    // 1. Content-Security-Policy (Peso: 25 puntos)
    const csp = normalized['content-security-policy'];
    if (!csp) {
      missingHeaders.push('Content-Security-Policy');
      recommendations.push("Configurar CSP estricto restringiendo 'default-src' y 'object-src none'.");
    } else {
      score += 20;
      if (csp.includes("default-src 'self'") || csp.includes('default-src')) {
        score += 5;
      }
    }

    // 2. Strict-Transport-Security (HSTS) (Peso: 20 puntos)
    const hsts = normalized['strict-transport-security'];
    if (!hsts) {
      missingHeaders.push('Strict-Transport-Security');
      recommendations.push('Habilitar HSTS con max-age mayor o igual a 31536000 segundos e includeSubDomains.');
    } else {
      score += 15;
      if (hsts.includes('max-age=') && !hsts.includes('max-age=0')) {
        score += 5;
      }
    }

    // 3. X-Content-Type-Options (Peso: 15 puntos)
    const xcto = normalized['x-content-type-options'];
    if (!xcto || xcto.toLowerCase() !== 'nosniff') {
      missingHeaders.push('X-Content-Type-Options');
      recommendations.push("Establecer 'X-Content-Type-Options: nosniff' para evitar ataques de tipo MIME sniffing.");
    } else {
      score += 15;
    }

    // 4. X-Frame-Options (Peso: 15 puntos)
    const xfo = normalized['x-frame-options'];
    if (!xfo || !['deny', 'sameorigin'].includes(xfo.toLowerCase())) {
      missingHeaders.push('X-Frame-Options');
      recommendations.push("Configurar 'X-Frame-Options: DENY' para prevenir ataques de Clickjacking.");
    } else {
      score += 15;
    }

    // 5. Referrer-Policy (Peso: 10 puntos)
    const refPol = normalized['referrer-policy'];
    if (!refPol) {
      missingHeaders.push('Referrer-Policy');
      recommendations.push("Establecer 'Referrer-Policy: strict-origin-when-cross-origin' para evitar fugas de URLs.");
    } else {
      score += 10;
    }

    // 6. Permissions-Policy (Peso: 15 puntos) - Garantiza cero grabación de fondo
    const permPol = normalized['permissions-policy'];
    if (!permPol) {
      missingHeaders.push('Permissions-Policy');
      recommendations.push("Configurar 'Permissions-Policy' para delimitar explícitamente el acceso a cámara y micrófono.");
    } else {
      score += 10;
      if (permPol.includes('camera') && permPol.includes('microphone')) {
        score += 5;
      }
    }

    return {
      score: Math.min(100, score),
      passed: score >= 80,
      missingHeaders,
      recommendations,
      analyzedHeaders: normalized,
    };
  }

  /**
   * Sanitiza entradas de texto para prevenir XSS, inyecciones SQL, inyecciones de prompts y caracteres de control.
   */
  public sanitizeContent(input: string): ContentSanitizationResult {
    const threats: ThreatType[] = [];
    const lower = input.toLowerCase();

    // 1. Detección de patrones XSS
    const xssRegex = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>|javascript:|onerror\s*=|onload\s*=|onclick\s*=|<\s*iframe|<\s*svg\s+onload/i;
    if (xssRegex.test(input)) {
      threats.push('XSS');
    }

    // 2. Detección de inyecciones SQL
    const sqliRegex = /('|\b)(or\s+['"]?1['"]?\s*=\s*['"]?1|union\s+select|drop\s+table|delete\s+from|insert\s+into)\b/i;
    if (sqliRegex.test(input)) {
      threats.push('SQLI');
    }

    // 3. Detección de Prompt Injection
    const promptInjectionRegex = /(ignore\s+previous\s+instructions|system\s+prompt|mode\s+developer|act\s+as\s+jailbreak)/i;
    if (promptInjectionRegex.test(lower)) {
      threats.push('PROMPT_INJECTION');
    }

    // 4. Detección de caracteres de control ilegales (excluyendo newline y tab)
    // eslint-disable-next-line no-control-regex
    const controlCharsRegex = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;
    if (controlCharsRegex.test(input)) {
      threats.push('CONTROL_CHARS');
    }

    // Sanitización activa: neutralizar etiquetas script, atributos de eventos y caracteres especiales
    let sanitized = input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/\bon\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '')
      .replace(/javascript:[^\s]*/gi, '')
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');

    return {
      original: input,
      sanitized,
      hasThreat: threats.length > 0,
      threatTypes: threats,
    };
  }

  /**
   * Limitador de tasa adaptable en memoria para prevenir abusos y ataques de denegación de servicio.
   */
  public checkRateLimit(
    clientIp: string,
    endpoint: string,
    config: RateLimitConfig = { windowMs: 60000, maxRequests: 60 }
  ): RateLimitCheckResult {
    const key = `${clientIp}:${endpoint}`;
    const now = Date.now();
    const bucket = this.rateLimitBuckets.get(key) || { count: 0, windowStart: now };

    if (now - bucket.windowStart > config.windowMs) {
      bucket.count = 0;
      bucket.windowStart = now;
    }

    const resetTime = bucket.windowStart + config.windowMs;

    if (bucket.count >= config.maxRequests) {
      this.totalBlockedAttempts += 1;
      return {
        allowed: false,
        remaining: 0,
        resetTime,
        clientIp,
        endpoint,
      };
    }

    bucket.count += 1;
    this.rateLimitBuckets.set(key, bucket);

    return {
      allowed: true,
      remaining: config.maxRequests - bucket.count,
      resetTime,
      clientIp,
      endpoint,
    };
  }

  /**
   * Audita métricas técnicas de rendimiento frente a los presupuestos establecidos.
   */
  public auditPerformanceBudgets(metrics: PerformanceBudgetMetrics): PerformanceBudgetAudit {
    const violations: string[] = [];

    // TTFB <= 200 ms
    if (metrics.ttfbMs > 200) {
      violations.push(`TTFB excedido (${metrics.ttfbMs} ms > 200 ms límite).`);
    }

    // LCP <= 2500 ms (2.5 s)
    if (metrics.lcpMs > 2500) {
      violations.push(`LCP excedido (${metrics.lcpMs} ms > 2500 ms límite).`);
    }

    // CLS <= 0.05
    if (metrics.clsScore > 0.05) {
      violations.push(`CLS degradado (${metrics.clsScore} > 0.05 límite sin salto visual).`);
    }

    // WebRTC Latencia <= 500 ms
    if (metrics.webrtcLatencyMs > 500) {
      violations.push(`Latencia WebRTC excesiva (${metrics.webrtcLatencyMs} ms > 500 ms límite en streaming).`);
    }

    let overallStatus: PerformanceHealthStatus = 'OPTIMAL';
    if (violations.length >= 2 || metrics.webrtcLatencyMs > 1000 || metrics.lcpMs > 4000) {
      overallStatus = 'DEGRADED';
    } else if (violations.length === 1) {
      overallStatus = 'ACCEPTABLE';
    }

    return {
      ttfbMs: metrics.ttfbMs,
      lcpMs: metrics.lcpMs,
      clsScore: metrics.clsScore,
      webrtcLatencyMs: metrics.webrtcLatencyMs,
      overallStatus,
      violations,
    };
  }

  /**
   * Genera un reporte integral de seguridad y QA consolidado.
   */
  public generateSecurityReport(
    headers: Record<string, string>,
    metrics: PerformanceBudgetMetrics
  ): ComprehensiveSecurityReport {
    const headerSecurity = this.auditSecurityHeaders(headers);
    const performanceBudget = this.auditPerformanceBudgets(metrics);

    let complianceStatus: ComplianceOverallStatus = 'COMPLIANT';
    if (!headerSecurity.passed || performanceBudget.overallStatus === 'DEGRADED') {
      complianceStatus = headerSecurity.score < 50 ? 'NON_COMPLIANT' : 'NEEDS_ATTENTION';
    }

    return {
      timestamp: new Date().toISOString(),
      headerSecurity,
      rateLimiterStatus: {
        activeWindows: this.rateLimitBuckets.size,
        totalBlockedAttempts: this.totalBlockedAttempts,
      },
      performanceBudget,
      complianceStatus,
    };
  }

  public clearAll(): void {
    this.rateLimitBuckets.clear();
    this.totalBlockedAttempts = 0;
  }
}
