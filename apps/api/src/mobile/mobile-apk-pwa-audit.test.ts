/**
 * apps/api/src/mobile/mobile-apk-pwa-audit.test.ts
 * Verificación de APK release, CI/CD Android, Dockerfile, PWA (manifest/sw.js) y UI LiveLuxury Mobile.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootstrap } from '../main.ts';

test('Android CI, Dockerfile, Capacitor y Manifest cumplen requisitos de release seguro', () => {
  const root = process.cwd();
  const wf = readFileSync(join(root, '.github/workflows/build-android-apk.yml'), 'utf8');
  assert.ok(wf.includes('assembleRelease'), 'Workflow debe compilar assembleRelease');
  assert.equal(wf.includes('assembleDebug'), false, 'Workflow NO debe distribuir APK debug como release');
  assert.ok(wf.includes('apksigner'), 'Workflow debe verificar firma con apksigner');
  assert.ok(wf.includes('sha256sum'), 'Workflow debe calcular SHA-256');
  assert.ok(wf.includes('release-meta.json'), 'Workflow debe generar release-meta.json');
  assert.ok(wf.includes('npm test'), 'Workflow debe ejecutar tests previos');

  const dockerfile = readFileSync(join(root, 'Dockerfile'), 'utf8');
  assert.ok(dockerfile.includes('manifest.json'), 'Dockerfile debe copiar manifest.json');
  assert.ok(dockerfile.includes('sw.js'), 'Dockerfile debe copiar sw.js');
  assert.ok(dockerfile.includes('assets'), 'Dockerfile debe copiar assets/');
  assert.ok(dockerfile.includes('public/downloads'), 'Dockerfile debe preparar public/downloads');

  const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
  const sizes = (manifest.icons || []).map((i: any) => i.sizes);
  assert.ok(sizes.includes('192x192'), 'manifest.json debe incluir icono 192x192');
  assert.ok(sizes.includes('512x512'), 'manifest.json debe incluir icono 512x512');
  assert.ok(existsSync(join(root, 'assets/icons/icon-192x192.png')));
  assert.ok(existsSync(join(root, 'assets/icons/icon-512x512.png')));

  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  for (const p of ['/api/', '/auth', '/wallet', '/payments', '/admin', '/ledger', '/downloads/']) {
    assert.ok(sw.includes(p), `sw.js debe excluir ${p} del caché`);
  }
  assert.ok(sw.includes('/assets/icons/icon-192x192.png'));

  const cap = JSON.parse(readFileSync(join(root, 'capacitor.config.json'), 'utf8'));
  assert.equal(cap.server?.androidScheme, 'https');
  assert.equal(cap.server?.cleartext, false);
  assert.equal(cap.android?.allowMixedContent, false);
  assert.equal(cap.android?.webContentsDebuggingEnabled, false);

  const html = readFileSync(join(root, 'platform_showcase.html'), 'utf8');
  const idx = readFileSync(join(root, 'index.html'), 'utf8');
  assert.equal(html, idx, 'index.html y platform_showcase.html deben coincidir');
  assert.ok(html.includes('id="liveluxury-mobile-section"'));
  assert.ok(html.includes('Descargar aplicación'));
  assert.ok(html.includes('id="btn-install-ios"'));
  assert.ok(html.includes('id="btn-install-pwa"'));
  assert.ok(html.includes('id="btn-continue-web"'));
  assert.ok(html.includes('dismissMobileBanner'));
  assert.equal(html.includes('pendiente de compilación JDK 17'), false, 'No debe exponer JDK/Gradle/SDK en UI pública');
});

test('Endpoints HTTP /api/v1/app/release-info, /downloads/*.apk, /manifest.json y /sw.js', async () => {
  const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
  process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';
  const { server, port } = await bootstrap(0);
  try {
    const base = `http://127.0.0.1:${port}`;
    const relRes = await fetch(`${base}/api/v1/app/release-info`);
    assert.equal(relRes.status, 200);
    const relJson = (await relRes.json()) as any;
    assert.equal(relJson.data.apkAvailable, false);
    assert.equal(relJson.data.apkUrl, null);
    assert.equal(relJson.data.pwaSupported, true);
    assert.equal(relJson.data.buildRequirements, undefined, 'No debe filtrar requisitos técnicos JDK/SDK');

    const apkRes = await fetch(`${base}/downloads/liveluxury-beta-v1.0.0.apk`);
    assert.equal(apkRes.status, 404);

    const manRes = await fetch(`${base}/manifest.json`);
    assert.equal(manRes.status, 200);

    const swRes = await fetch(`${base}/sw.js`);
    assert.equal(swRes.status, 200);

    const i192 = await fetch(`${base}/assets/icons/icon-192x192.png`);
    assert.equal(i192.status, 200);

    const i512 = await fetch(`${base}/assets/icons/icon-512x512.png`);
    assert.equal(i512.status, 200);
  } finally {
    process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
    server.close();
  }
});
