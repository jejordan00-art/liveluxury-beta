import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bootstrap } from '../main.ts';
import { AuthEngine } from './auth-engine.ts';

describe('PROMPT 43 - Separación de 4 Áreas, Limpieza HTML Pública y RBAC Backend (14 Pruebas Obligatorias)', () => {
  it('1-9 & 12-14: Protege endpoints públicos, monitoreo, moderación, administración, laboratorio, contenido restringido y auditoría', async () => {
    const prevRateLimit = process.env.RATE_LIMIT_MAX_PER_MIN;
    const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
    const prevSecret = process.env.APP_SECRET;
    process.env.RATE_LIMIT_MAX_PER_MIN = '1000';
    process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';
    process.env.APP_SECRET = 'prompt43_test_secret_min_32_characters_long';

    const { server, port } = await bootstrap(0);

    try {
      const base = `http://127.0.0.1:${port}`;
      const auth = new AuthEngine(process.env.APP_SECRET);

      const demoPass = process.env.DEMO_PASSWORD ?? 'demo-pass-2026';
      const loginAs = async (email: string) => {
        const res = await fetch(`${base}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: demoPass }),
        });
        const body = (await res.json()) as any;
        assert.equal(res.status, 200, `Login falló para ${email}`);
        return body.data.token as string;
      };

      const tokViewer = await loginAs('viewer@demo.com');
      const tokModel = await loginAs('model@demo.com');
      const tokStudio = await loginAs('studio@demo.com');
      const tokModerator = await loginAs('moderator@demo.com');
      const tokMonitor = await loginAs('monitor@demo.com');
      const tokAdmin = await loginAs('admin@demo.com');
      const tokSuper = await loginAs('superadmin@demo.com');
      const tokMinor = await loginAs('minor@demo.com');

      const call = async (path: string, token?: string) => {
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch(`${base}${path}`, { headers });
        const body = await res.json().catch(() => ({}));
        return { status: res.status, body };
      };

      // 8. Sin sesión -> 401 en rutas privadas/internas/restringidas
      for (const p of [
        '/api/v1/infrastructure/noc-status',
        '/api/v1/growth/telemetry',
        '/api/v1/admin/rbac/audit-log',
        '/api/v1/media-vault/demo',
        '/api/v1/innovation/status',
      ]) {
        const r = await call(p);
        assert.equal(r.status, 401, `Se esperaba 401 sin sesión en ${p}`);
      }

      // 1, 2, 3. VIEWER, MODEL, STUDIO -> 403 en Admin, Seguridad, NOC, Lab, Rutas antiguas
      for (const tok of [tokViewer, tokModel, tokStudio]) {
        for (const p of [
          '/api/v1/infrastructure/noc-status',
          '/api/v1/growth/telemetry',
          '/api/v1/admin/rbac/audit-log',
          '/api/v1/ai-enterprise/status',
          '/api/v1/commercial-launch/status',
          '/api/v1/innovation/status',
          '/api/v1/controlled-beta/invitations',
          '/api/v1/enterprise-admin/overview',
        ]) {
          const r = await call(p, tok);
          assert.equal(r.status, 403, `Se esperaba 403 en ${p}`);
        }
      }

      // 4. MODERATOR accede a moderación (no rechazado por gate), pero bloqueado en admin y NOC
      assert.equal((await call('/api/v1/admin/rbac/audit-log', tokModerator)).status, 403);
      assert.equal((await call('/api/v1/infrastructure/noc-status', tokModerator)).status, 403);
      assert.notEqual((await call('/api/v1/trust-safety/overview', tokModerator)).status, 403);

      // 7. MONITOR accede a monitoreo asignado, pero 403 en admin/seguridad/lab
      assert.equal((await call('/api/v1/infrastructure/noc-status', tokMonitor)).status, 200);
      assert.equal((await call('/api/v1/admin/rbac/audit-log', tokMonitor)).status, 403);
      assert.equal((await call('/api/v1/growth/telemetry', tokMonitor)).status, 403);
      assert.equal((await call('/api/v1/innovation/status', tokMonitor)).status, 403);

      // 12. Contenido restringido bloqueado sin verificación de edad (403 AGE_VERIFICATION_REQUIRED)
      const minorVault = await call('/api/v1/media-vault/items', tokMinor);
      assert.equal(minorVault.status, 403);
      assert.equal(minorVault.body?.error?.code, 'AGE_VERIFICATION_REQUIRED');

      // 5, 6 & 14. ADMIN y SUPER_ADMIN acceden y las denegaciones/acciones quedan auditadas
      const adminAudit = await call('/api/v1/admin/rbac/audit-log', tokAdmin);
      assert.equal(adminAudit.status, 200);
      assert.ok(adminAudit.body.data.deniedCount >= 10);
      assert.ok(adminAudit.body.data.adminActionsCount >= 1);

      const superAudit = await call('/api/v1/admin/rbac/audit-log', tokSuper);
      assert.equal(superAudit.status, 200);
      assert.equal((await call('/api/v1/infrastructure/noc-status', tokSuper)).status, 200);
    } finally {
      server.close();
      if (prevRateLimit === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
      else process.env.RATE_LIMIT_MAX_PER_MIN = prevRateLimit;
      if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
      else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
      if (prevSecret === undefined) delete process.env.APP_SECRET;
      else process.env.APP_SECRET = prevSecret;
    }
  });

  it('10 & 11: HTML público sin menús internos expuestos, con paridad y sin datos ficticios como actividad real', () => {
    const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');
    const showcase = readFileSync(resolve(repoRoot, 'platform_showcase.html'), 'utf8');
    const indexHtml = readFileSync(resolve(repoRoot, 'index.html'), 'utf8');

    assert.equal(showcase, indexHtml, 'platform_showcase.html e index.html deben mantener paridad exacta');
    assert.equal(showcase.includes('42 SALAS ACTIVAS'), false, 'No debe mostrar "42 SALAS ACTIVAS" como actividad real');
    assert.equal(showcase.includes('VISTA DEMO · SANDBOX'), true);
    assert.equal(showcase.includes('BROADCAST_ENABLED=false'), true);
    assert.equal(showcase.includes('isViewAuthorizedForCurrentSession'), true);
    assert.equal(showcase.includes('ADMIN_CATEGORIZED_NAV'), true);

    // Verificar que #platform-tool-select público no contiene módulos internos
    const toolSelectStart = showcase.indexOf('id="platform-tool-select"');
    const toolSelectEnd = showcase.indexOf('</select>', toolSelectStart);
    const publicSelectBlock = showcase.slice(toolSelectStart, toolSelectEnd);
    for (const forbidden of ['Security Command', 'NOC & Infraestructura', 'Growth Command', 'AI Enterprise', 'Production Readiness', 'Commercial Launch', 'Innovation Lab']) {
      assert.equal(publicSelectBlock.includes(forbidden), false, `El selector público no debe contener ${forbidden}`);
    }
  });
});
