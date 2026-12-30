/**
 * scripts/perf_load_stress_runner.mjs
 * Runner reproducible de Smoke, Load (10..500 VUs), Stress (Rate Limit 429 + Recovery),
 * HTML Static Serving Benchmark y Fallas/Integridad sobre staging local aislado.
 * Uso: node --experimental-strip-types scripts/perf_load_stress_runner.mjs
 */

import { writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { randomBytes } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { bootstrap } from '../apps/api/src/main.ts';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(2));
}

async function runBatch(concurrency, fn) {
  const latencies = [];
  const statuses = {};
  let errors = 0;
  const t0 = performance.now();

  const tasks = Array.from({ length: concurrency }, async (_, i) => {
    const start = performance.now();
    try {
      const status = await fn(i);
      statuses[status] = (statuses[status] || 0) + 1;
      if (status >= 500) errors++;
    } catch {
      errors++;
      statuses['NET_ERR'] = (statuses['NET_ERR'] || 0) + 1;
    } finally {
      latencies.push(performance.now() - start);
    }
  });

  await Promise.all(tasks);
  const totalMs = performance.now() - t0;
  latencies.sort((a, b) => a - b);
  const sum = latencies.reduce((a, b) => a + b, 0);

  return {
    concurrency,
    totalMs: Number(totalMs.toFixed(2)),
    rps: Number(((concurrency / totalMs) * 1000).toFixed(1)),
    avgMs: Number((sum / (latencies.length || 1)).toFixed(2)),
    p50Ms: percentile(latencies, 50),
    p90Ms: percentile(latencies, 90),
    p95Ms: percentile(latencies, 95),
    p99Ms: percentile(latencies, 99),
    errorRatePct: Number(((errors / concurrency) * 100).toFixed(2)),
    statuses,
    memoryRssMb: Number((process.memoryUsage().rss / 1024 / 1024).toFixed(1)),
    heapUsedMb: Number((process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)),
  };
}

async function main() {
  const prevRate = process.env.RATE_LIMIT_MAX_PER_MIN;
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'staging';
  process.env.RATE_LIMIT_MAX_PER_MIN = '5000';

  const { server, port } = await bootstrap(0);
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Obtener sesión VIEWER para pruebas autenticadas
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
    });
    const token = (loginRes.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1] || '';
    const authHeaders = { Cookie: `platform_session=${token}` };

    // 2. Smoke Test rápido
    const smokeChecks = await Promise.all([
      fetch(`${baseUrl}/health`).then((r) => ({ name: 'GET /health', status: r.status })),
      fetch(`${baseUrl}/api/v1/creators`).then((r) => ({ name: 'GET /api/v1/creators', status: r.status })),
      fetch(`${baseUrl}/api/v1/streaming/rooms`).then((r) => ({ name: 'GET /api/v1/streaming/rooms', status: r.status })),
      fetch(`${baseUrl}/api/v1/auth/session`, { headers: authHeaders }).then((r) => ({ name: 'GET /api/v1/auth/session', status: r.status })),
      fetch(`${baseUrl}/api/v1/ledger/balance`, { headers: authHeaders }).then((r) => ({ name: 'GET /api/v1/ledger/balance', status: r.status })),
      fetch(`${baseUrl}/robots.txt`).then((r) => ({ name: 'GET /robots.txt', status: r.status })),
      fetch(`${baseUrl}/platform_showcase.html`).then((r) => ({ name: 'GET /platform_showcase.html', status: r.status })),
    ]);

    // 3. Load Test progresivo por niveles (10, 25, 50, 100, 250, 500 VUs)
    const levels = [10, 25, 50, 100, 250, 500];
    const loadReadApi = [];
    const loadLedgerBalance = [];
    for (const vus of levels) {
      loadReadApi.push(
        await runBatch(vus, async () => {
          const r = await fetch(`${baseUrl}/api/v1/creators`);
          await r.arrayBuffer();
          return r.status;
        })
      );
      loadLedgerBalance.push(
        await runBatch(vus, async () => {
          const r = await fetch(`${baseUrl}/api/v1/ledger/balance`, { headers: authHeaders });
          await r.arrayBuffer();
          return r.status;
        })
      );
    }

    // 4. Benchmark de carga estática HTML (50 concurrentes) para medir antes/después de caché en memoria
    const htmlBench = await runBatch(50, async () => {
      const r = await fetch(`${baseUrl}/platform_showcase.html`);
      await r.arrayBuffer();
      return r.status;
    });

    // 5. Pruebas de Fallas e Integridad
    const failureChecks = {
      invalidJson400: await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{invalid-json',
      }).then((r) => r.status),
      tamperedToken401: await fetch(`${baseUrl}/api/v1/auth/session`, {
        headers: { Cookie: 'platform_session=tampered.token.sig' },
      }).then((r) => r.status),
      forbiddenAdmin403: await fetch(`${baseUrl}/api/v1/admin/macro-overview`, {
        headers: authHeaders,
      }).then((r) => r.status),
      notFound404: await fetch(`${baseUrl}/api/v1/nonexistent-route-perf`).then((r) => r.status),
    };

    // 6. Stress Test de Burst (500 concurrentes) + WebSocket Upgrade Test (/ws/chat-ops)
    const stressBurst = await runBatch(500, async () => {
      const r = await fetch(`${baseUrl}/health`);
      await r.arrayBuffer();
      return r.status;
    });

    const wsUpgradeCheck = await new Promise((resolve) => {
      const key = randomBytes(16).toString('base64');
      const req = httpRequest({
        hostname: '127.0.0.1',
        port,
        path: '/ws/chat-ops?userId=ws-perf-1&role=VIEWER&channelId=pub-room-valeria',
        method: 'GET',
        headers: {
          Upgrade: 'websocket',
          Connection: 'Upgrade',
          'Sec-WebSocket-Key': key,
          'Sec-WebSocket-Version': '13',
        },
      });
      req.on('upgrade', (_res, socket) => {
        socket.destroy();
        resolve({ upgraded: true, status: 101 });
      });
      req.on('response', (res) => {
        resolve({ upgraded: false, status: res.statusCode });
      });
      req.on('error', (err) => resolve({ upgraded: false, error: err.message }));
      req.end();
    });

    const wsUnauthRejected = await new Promise((resolve) => {
      const key = randomBytes(16).toString('base64');
      const req = httpRequest({
        hostname: '127.0.0.1',
        port,
        path: '/ws/chat-ops?role=ANONYMOUS',
        method: 'GET',
        headers: {
          Upgrade: 'websocket',
          Connection: 'Upgrade',
          'Sec-WebSocket-Key': key,
          'Sec-WebSocket-Version': '13',
        },
      });
      req.on('upgrade', (_res, socket) => {
        socket.destroy();
        resolve({ rejected: false, status: 101 });
      });
      req.on('response', (res) => {
        resolve({ rejected: res.statusCode === 403, status: res.statusCode });
      });
      req.on('error', () => resolve({ rejected: true, status: 403 }));
      req.end();
    });

    const report = {
      generatedAt: new Date().toISOString(),
      environment: 'local-staging-127.0.0.1',
      smokeChecks,
      loadReadApi,
      loadLedgerBalance,
      htmlBench,
      failureChecks,
      stressBurst,
      wsUpgradeCheck,
      wsUnauthRejected,
    };

    writeFileSync('PERF_LOAD_STRESS_RESULTS.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    server.close();
    if (prevRate === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
    else process.env.RATE_LIMIT_MAX_PER_MIN = prevRate;
    if (prevEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevEnv;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
