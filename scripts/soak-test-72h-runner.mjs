/**
 * scripts/soak-test-72h-runner.mjs
 * Infraestructura reproducible para Soak Test de 72 horas (259,200 s) en staging/local.
 * Uso:
 *   node --experimental-strip-types scripts/soak-test-72h-runner.mjs --duration-seconds=10
 *   node --experimental-strip-types scripts/soak-test-72h-runner.mjs --duration-seconds=259200
 */

import { bootstrap } from '../apps/api/src/main.ts';
import { LedgerEngine } from '../apps/api/src/ledger/ledger-engine.ts';

const argDur = process.argv.find((a) => a.startsWith('--duration-seconds='));
const durationSeconds = Math.max(3, Number(argDur ? argDur.split('=')[1] : 10));

process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';
process.env.PAYMENT_MODE = 'sandbox';
process.env.REAL_PAYMENTS_ENABLED = 'false';
process.env.BROADCAST_ENABLED = 'false';
process.env.RATE_LIMIT_MAX_PER_MIN = '50000';

const startedAt = new Date().toISOString();
const { server, port } = await bootstrap(0);
const baseUrl = `http://127.0.0.1:${port}`;

const sixAccounts = [
  'viewer@demo.com',
  'model@demo.com',
  'studio@demo.com',
  'moderator@demo.com',
  'admin@demo.com',
  'superadmin@demo.com',
];

const cookies = [];
for (const email of sixAccounts) {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'demo-pass-2026' }),
  });
  const token = (res.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1] || '';
  cookies.push({ email, cookie: `platform_session=${token}`, ok: res.status === 200 });
}

const ledger = new LedgerEngine();
ledger.creditFaucet({ userId: 'soak_viewer', amount: 100000, idempotencyKey: 'soak_init', reason: 'Soak baseline' });

async function runWindow(concurrency, windowMs) {
  const lat = [];
  let ok = 0;
  let err = 0;
  const end = Date.now() + windowMs;
  let seq = 0;

  async function worker() {
    while (Date.now() < end) {
      const i = seq++;
      const pick = cookies[i % cookies.length];
      const endpoint = i % 3 === 0 ? '/health' : i % 3 === 1 ? '/api/v1/auth/session' : '/api/v1/legal/documents';
      const t0 = performance.now();
      try {
        const res = await fetch(`${baseUrl}${endpoint}`, {
          headers: endpoint === '/api/v1/auth/session' ? { Cookie: pick.cookie } : undefined,
        });
        lat.push(performance.now() - t0);
        if (res.status === 200) ok++;
        else err++;
      } catch {
        err++;
      }
    }
  }

  const tStart = performance.now();
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const elapsedSec = (performance.now() - tStart) / 1000;
  lat.sort((a, b) => a - b);
  const p = (q) => (lat.length ? Number(lat[Math.min(lat.length - 1, Math.floor(lat.length * q))].toFixed(2)) : 0);
  const mem = process.memoryUsage();
  return {
    ok,
    err,
    rps: Number((ok / Math.max(0.001, elapsedSec)).toFixed(1)),
    p50ms: p(0.5),
    p95ms: p(0.95),
    rssMb: Number((mem.rss / 1048576).toFixed(1)),
    heapUsedMb: Number((mem.heapUsed / 1048576).toFixed(1)),
  };
}

const sliceMs = Math.max(1000, Math.floor((durationSeconds * 1000) / 3));
const initial = await runWindow(5, sliceMs);
const middle = await runWindow(15, sliceMs);
const final = await runWindow(5, sliceMs);

// Idempotencia sandbox en repetición
const tip1 = ledger.processTip({ senderUserId: 'soak_viewer', recipientUserId: 'soak_model', amount: 10, idempotencyKey: 'soak_tip_1', roomId: 'soak_r1' });
const tipDup = ledger.processTip({ senderUserId: 'soak_viewer', recipientUserId: 'soak_model', amount: 10, idempotencyKey: 'soak_tip_1', roomId: 'soak_r1' });

const finishedAt = new Date().toISOString();
server.close();

console.log(
  JSON.stringify({
    startedAt,
    finishedAt,
    configuredDurationSeconds: durationSeconds,
    sixRolesLoggedIn: cookies.every((c) => c.ok),
    initial,
    middle,
    final,
    sandboxIdempotencyOk: Boolean(
      tip1.transaction &&
        tipDup.transaction &&
        tip1.transaction.id === tipDup.transaction.id &&
        ledger.getWalletBalance('soak_model').availableCredits + ledger.getBalance('platform:commission') === 10,
    ),
  }),
);
