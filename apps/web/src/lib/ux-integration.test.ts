import test from 'node:test';
import assert from 'node:assert/strict';
import { FocusTrapSimulator } from './keyboard-nav.ts';
import { resolveRouteAccess } from './route-resolver.ts';

test('Fase 2.C - Pruebas de integración UX: Navegación por teclado y resolución de pantallas', async (t) => {
  await t.test('FocusTrap cicla el foco ordenadamente con Tab y Shift+Tab sin salir del modal', () => {
    let closed = false;
    const elements = ['btn-cancel', 'input-tokens', 'btn-confirm'];
    const trap = new FocusTrapSimulator(elements, {
      initialFocusIndex: 0,
      onEscape: () => {
        closed = true;
      },
    });

    assert.equal(trap.getCurrentFocus(), 'btn-cancel');

    // Tab -> btn-confirm
    assert.equal(trap.handleTab(false), 'input-tokens');
    assert.equal(trap.handleTab(false), 'btn-confirm');
    // Tab en el último cicla al primero
    assert.equal(trap.handleTab(false), 'btn-cancel');

    // Shift+Tab cicla en reversa al último
    assert.equal(trap.handleTab(true), 'btn-confirm');

    // Escape invoca el cierre
    assert.equal(trap.handleEscape(), true);
    assert.equal(closed, true);
  });

  await t.test('RouteResolver bloquea a espectadores no adultos de entrar a /live o /discover', () => {
    const unverified = { role: 'ANONYMOUS' as const, isAdult: false, hasKYC: false };
    const res = resolveRouteAccess('/live', unverified);
    assert.equal(res.allowed, false);
    assert.equal(res.redirectTo, '/age-check');
  });

  await t.test('RouteResolver exige KYC para entrar al Creator Studio', () => {
    const modelWithoutKYC = { role: 'MODEL' as const, isAdult: true, hasKYC: false };
    const res = resolveRouteAccess('/creator/studio', modelWithoutKYC);
    assert.equal(res.allowed, false);
    assert.equal(res.redirectTo, '/creator/onboarding');
  });

  await t.test('RouteResolver autoriza a modelos con KYC acceder al Studio y Dashboard', () => {
    const approvedModel = { role: 'MODEL' as const, isAdult: true, hasKYC: true };
    const resStudio = resolveRouteAccess('/creator/studio', approvedModel);
    assert.equal(resStudio.allowed, true);

    const resDash = resolveRouteAccess('/creator/dashboard', approvedModel);
    assert.equal(resDash.allowed, true);
  });

  await t.test('RouteResolver restringe el panel /admin exclusivamente al rol ADMIN', () => {
    const viewer = { role: 'VIEWER' as const, isAdult: true, hasKYC: false };
    const res = resolveRouteAccess('/admin', viewer);
    assert.equal(res.allowed, false);
    assert.equal(res.redirectTo, '/auth/login');

    const admin = { role: 'ADMIN' as const, isAdult: true, hasKYC: false };
    assert.equal(resolveRouteAccess('/admin', admin).allowed, true);
  });
});
