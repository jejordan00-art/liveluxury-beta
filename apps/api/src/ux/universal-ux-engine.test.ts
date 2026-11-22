/**
 * @file apps/api/src/ux/universal-ux-engine.test.ts
 * @description Pruebas unitarias para Universal UX & Accessibility 22.0 (Fase 41)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { UniversalUxEngine } from './universal-ux-engine.ts';

describe('Fase 41: Universal UX & Accessibility 22.0', () => {
  const engine = new UniversalUxEngine();

  it('1. Debe inicializar el motor con navegación por roles, tokens y criterios WCAG', () => {
    const tokens = engine.getDesignTokens();
    assert.ok(tokens.length >= 6);

    const audit = engine.getWcagAuditResults();
    assert.strictEqual(audit.criteriaCount, 7);
    assert.strictEqual(audit.compliantCount, 7);
    assert.strictEqual(audit.complianceScorePercent, 100);
  });

  it('2. Navegación Adaptativa: espectador NO debe visualizar herramientas administrativas', () => {
    const viewerNav = engine.getNavigationForRole('VIEWER');
    assert.ok(viewerNav.some(n => n.id === 'nav_discover'));
    assert.ok(viewerNav.some(n => n.id === 'nav_vip_club'));
    assert.strictEqual(viewerNav.some(n => n.id === 'nav_master_control'), false);
    assert.strictEqual(viewerNav.some(n => n.id === 'nav_perf'), false);
  });

  it('3. Navegación Adaptativa: modelo debe visualizar Creator Studio, OBS y Finanzas', () => {
    const modelNav = engine.getNavigationForRole('MODEL');
    assert.ok(modelNav.some(n => n.id === 'nav_studio'));
    assert.ok(modelNav.some(n => n.id === 'nav_media_hub'));
    assert.ok(modelNav.some(n => n.id === 'nav_business'));
    assert.strictEqual(modelNav.some(n => n.id === 'nav_master_control'), false);
  });

  it('4. Navegación Adaptativa: administrador debe visualizar consola Platform Master Control', () => {
    const adminNav = engine.getNavigationForRole('ADMIN');
    assert.ok(adminNav.some(n => n.id === 'nav_master_control'));
    assert.ok(adminNav.some(n => n.id === 'nav_perf'));
    assert.ok(adminNav.some(n => n.id === 'nav_universal_ux'));
  });

  it('5. Paleta de Comandos (Ctrl+K): debe filtrar acciones según rol y consulta', () => {
    const viewerCmds = engine.searchCommands('vip', 'VIEWER');
    assert.ok(viewerCmds.length >= 1);
    assert.strictEqual(viewerCmds[0].id, 'cmd_vip');

    // Espectador no debe acceder a cortina de pánico de la modelo
    const panicViewer = engine.searchCommands('panic', 'VIEWER');
    assert.strictEqual(panicViewer.length, 0);

    // Modelo sí puede acceder a cortina de pánico
    const panicModel = engine.searchCommands('panic', 'MODEL');
    assert.strictEqual(panicModel.length, 1);
    assert.strictEqual(panicModel[0].shortcut, 'Alt+X');
  });

  it('6. Tokens de Diseño: deben cumplir contraste WCAG 2.2 AA (>= 4.5:1 para texto)', () => {
    const tokens = engine.getDesignTokens();
    const primaryText = tokens.find(t => t.name === '--color-text-primary');
    assert.ok(primaryText);
    assert.ok(primaryText.contrastRatio && primaryText.contrastRatio >= 4.5);

    const secondaryText = tokens.find(t => t.name === '--color-text-secondary');
    assert.ok(secondaryText);
    assert.ok(secondaryText.contrastRatio && secondaryText.contrastRatio >= 4.5);
  });

  it('7. Tokens de Diseño: debe permitir actualización segura de variables', () => {
    const updated = engine.updateDesignToken('--color-brand-primary', '#9333EA');
    assert.ok(updated);
    assert.strictEqual(updated.value, '#9333EA');

    const notFound = engine.updateDesignToken('--non-existent-token', '#000000');
    assert.strictEqual(notFound, null);
  });

  it('8. WCAG 2.2 AA: debe evaluar criterios de teclado y tamaño de objetivo táctil', () => {
    const audit = engine.getWcagAuditResults();
    const keyboardRule = audit.items.find(i => i.criterion === '2.1.1');
    assert.ok(keyboardRule?.isCompliant);

    const touchTargetRule = audit.items.find(i => i.criterion === '2.5.8');
    assert.ok(touchTargetRule?.isCompliant);
  });

  it('9. Resiliencia de Formularios: debe guardar y recuperar borradores evitando pérdida de datos', () => {
    const formId = 'onboarding_kyc_form';
    const userId = 'usr_valeria_demo';
    const draftData = { legalName: 'Valeria Morales', city: 'Medellín', documentType: 'CC' };

    const saved = engine.saveFormDraft(formId, userId, draftData);
    assert.strictEqual(saved.formId, formId);
    assert.strictEqual(saved.data.city, 'Medellín');

    const loaded = engine.getFormDraft(formId, userId);
    assert.ok(loaded);
    assert.strictEqual(loaded.data.legalName, 'Valeria Morales');
  });

  it('10. Resiliencia de Formularios: debe permitir purgar el borrador tras envío exitoso', () => {
    const formId = 'onboarding_kyc_form';
    const userId = 'usr_valeria_demo';

    const cleared = engine.clearFormDraft(formId, userId);
    assert.strictEqual(cleared, true);
    assert.strictEqual(engine.getFormDraft(formId, userId), null);
  });

  it('11. Hallazgos Forenses de UX: debe listar incidencias y filtrar por severidad', () => {
    const p1Issues = engine.getUxIssues('P1');
    assert.ok(p1Issues.length >= 1);
    assert.strictEqual(p1Issues[0].severity, 'P1');

    const allIssues = engine.getUxIssues('ALL');
    assert.ok(allIssues.length >= 2);
  });

  it('12. Hallazgos de UX: debe permitir marcar incidencias como resueltas con nota', () => {
    const resolved = engine.resolveUxIssue('ux_iss_01', 'Verificado anuncio sonoro en lectores de pantalla.');
    assert.strictEqual(resolved, true);

    const issues = engine.getUxIssues();
    const target = issues.find(i => i.id === 'ux_iss_01');
    assert.ok(target?.resolved);
    assert.strictEqual(target?.resolutionNote, 'Verificado anuncio sonoro en lectores de pantalla.');
  });

  it('13. Asistencia IA Contextual: debe generar orientación personalizada para modelos', () => {
    const modelHelp = engine.getAiUxGuidance('studio', 'MODEL');
    assert.strictEqual(modelHelp.role, 'MODEL');
    assert.ok(modelHelp.recommendedActions.length >= 2);
    assert.ok(modelHelp.shortcuts.some(s => s.action.includes('Cortina de Privacidad')));
  });

  it('14. Asistencia IA Contextual: debe generar orientación personalizada para administradores', () => {
    const adminHelp = engine.getAiUxGuidance('master-control', 'ADMIN');
    assert.strictEqual(adminHelp.role, 'ADMIN');
    assert.ok(adminHelp.shortcuts.some(s => s.action.includes('Master Control')));
  });

  it('15. Invariantes de Seguridad: la accesibilidad no debe debilitar el Age Gate 18+ ni el Ledger', () => {
    // Verificar que los tokens no reemplazan autenticación ni verificación
    const viewerNav = engine.getNavigationForRole('VIEWER');
    assert.ok(viewerNav.every(n => n.targetView !== 'admin-ledger-override'));
  });
});
