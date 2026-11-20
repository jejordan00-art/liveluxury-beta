import test from 'node:test';
import assert from 'node:assert/strict';
import { assemblePrivateConfirmDialog } from './composite-dialog.ts';

test('Fase 3.C - Pruebas de integración de componentes: Diálogo modal compuesto', async (t) => {
  await t.test('Diálogo con saldo suficiente habilita confirmación y genera atributos ARIA', () => {
    let confirmed = false;
    let cancelled = false;

    const dialog = assemblePrivateConfirmDialog({
      dialogId: 'dlg-private',
      titleId: 'dlg-title',
      creatorName: 'Valeria',
      ratePerMinute: 60,
      viewerBalance: 180,
      isOpen: true,
      onConfirm: () => {
        confirmed = true;
      },
      onCancel: () => {
        cancelled = true;
      },
    });

    assert.equal(dialog.dialogAttributes.role, 'dialog');
    assert.equal(dialog.dialogAttributes['aria-modal'], true);
    assert.equal(dialog.dialogAttributes['aria-labelledby'], 'dlg-title');
    assert.equal(dialog.dialogAttributes['aria-hidden'], false);

    assert.equal(dialog.canConfirm, true);
    assert.equal(dialog.confirmButton.textContents, 'Aceptar e Iniciar');
    assert.equal(dialog.confirmButton.attributes.disabled, undefined);
    assert.match(dialog.disclosureText, /hasta 3 minuto\(s\)/);
  });

  await t.test('Diálogo con saldo insuficiente desactiva botón de confirmación con mensaje claro', () => {
    const dialog = assemblePrivateConfirmDialog({
      dialogId: 'dlg-private-poor',
      titleId: 'dlg-title-poor',
      creatorName: 'Valeria',
      ratePerMinute: 80,
      viewerBalance: 30, // Menos de 1 minuto
      isOpen: true,
      onConfirm: () => {},
      onCancel: () => {},
    });

    assert.equal(dialog.canConfirm, false);
    assert.equal(dialog.confirmButton.textContents, 'Saldo Insuficiente');
    assert.equal(dialog.confirmButton.attributes.disabled, true);
    assert.equal(dialog.confirmButton.attributes['aria-disabled'], 'true');
    assert.equal(dialog.balanceIndicator.attributes['data-low-balance'], true);
  });
});
