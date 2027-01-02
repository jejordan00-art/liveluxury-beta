import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bootstrap } from '../main.ts';

describe('Auditoría de Encabezado, Avatar N, Menú Personal y Sesiones por Rol', () => {
  it('1-4 & 8: HTML público oculta avatar/wallet/DMs/notificaciones a invitados, sin letra N fija y con menú personal de 10 opciones', () => {
    const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');
    const html = readFileSync(resolve(repoRoot, 'platform_showcase.html'), 'utf8');
    const idx = readFileSync(resolve(repoRoot, 'index.html'), 'utf8');
    assert.equal(html, idx, 'Paridad exacta entre platform_showcase.html e index.html');

    const headerStart = html.indexOf('<header');
    const headerEnd = html.indexOf('</header>');
    const header = html.slice(headerStart, headerEnd);

    // Invitados ven login/registro (sin duplicados)
    assert.equal((header.match(/id="btn-header-login"/g) || []).length, 1);
    assert.equal((header.match(/id="btn-header-register"/g) || []).length, 1);

    // Avatar, wallet, DMs y notificaciones ocultos por defecto para invitados
    assert.equal(header.includes('id="header-user-menu-container" class="hidden relative"'), true);
    assert.equal(header.includes('id="header-wallet-pill" class="hidden '), true);
    assert.equal(header.includes('id="header-dm-btn" type="button" onclick="toggleHeaderDropdown(\'dm\')" class="hidden '), true);
    assert.equal(header.includes('id="header-notif-btn" type="button" onclick="toggleHeaderDropdown(\'notif\')" class="hidden '), true);

    // No debe existir el avatar fijo 'N' ni datos ficticios ni mención a Fase 14/48 en el header
    assert.equal(header.includes('>\r\n          N\r\n') || header.includes('>\n          N\n'), false);
    assert.equal(header.includes('1,250'), false);
    assert.equal(header.includes('Fase 14'), false);
    assert.equal(header.includes('Fase 48'), false);
    assert.equal(header.includes('Valentina Restrepo está EN VIVO'), false);

    // Menú personal cerrado por defecto con las 10 opciones requeridas
    assert.equal(header.includes('id="header-user-dropdown" role="menu" aria-hidden="true" class="hidden '), true);
    for (const label of [
      'Mi perfil',
      'Editar perfil',
      'Mi cuenta',
      'Billetera',
      'Favoritos',
      'Historial',
      'Preferencias',
      'Privacidad y seguridad',
      'Centro de ayuda',
      'Cerrar sesión',
    ]) {
      assert.equal(header.includes(label), true, `Falta opción "${label}" en menú personal`);
    }

    // Cálculo real de iniciales en JS y cierre con Escape / clic fuera
    assert.equal(html.includes('function computeUserInitials(user)'), true);
    assert.equal(html.includes('closeHeaderUserMenu();'), true);

    // Banderas obligatorias en render.yaml
    const renderYaml = readFileSync(resolve(repoRoot, 'render.yaml'), 'utf8');
    assert.equal(renderYaml.includes('ENFORCE_STRICT_SESSION_AUTH'), true);
    assert.equal(renderYaml.includes('sandbox'), true);
    assert.equal(renderYaml.includes('REAL_PAYMENTS_ENABLED'), true);
    assert.equal(renderYaml.includes('BROADCAST_ENABLED'), true);
  });

  it('5-6: Sesiones inválidas/expiradas y rutas protegidas responden 401/403 correctamente', async () => {
    const prevRate = process.env.RATE_LIMIT_MAX_PER_MIN;
    const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
    process.env.RATE_LIMIT_MAX_PER_MIN = '1000';
    process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';

    const { server, port } = await bootstrap(0);
    try {
      const base = `http://127.0.0.1:${port}`;
      // Sin sesión -> 401
      assert.equal((await fetch(`${base}/api/v1/admin/rbac/audit-log`)).status, 401);
      // Token inválido / expirado -> 401
      assert.equal(
        (await fetch(`${base}/api/v1/admin/rbac/audit-log`, { headers: { Authorization: 'Bearer invalid.expired.token' } })).status,
        401,
      );
      assert.equal(
        (await fetch(`${base}/api/v1/governance/admin/audit`, { headers: { Authorization: 'Bearer invalid.expired.token' } })).status,
        401,
      );
    } finally {
      server.close();
      if (prevRate === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
      else process.env.RATE_LIMIT_MAX_PER_MIN = prevRate;
      if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
      else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
    }
  });
});
