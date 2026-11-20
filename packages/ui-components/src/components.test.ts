import test from 'node:test';
import assert from 'node:assert/strict';
import { renderButton, renderBalanceChip, renderStopStreamButton } from './components.ts';

test('Fase 3.B - Flujo vertical de renderizado de componentes accesibles', async (t) => {
  await t.test('Button primario renderiza atributos accesibles y foco visible', () => {
    const btn = renderButton({
      children: 'Comenzar Privado',
      variant: 'primary',
      size: 'md',
    });

    assert.equal(btn.tag, 'button');
    assert.equal(btn.textContents, 'Comenzar Privado');
    assert.match(String(btn.attributes.class), /btn-primary/);
    assert.match(String(btn.attributes.class), /focus-visible:ring-2/);
    assert.equal(btn.attributes['aria-label'], 'Comenzar Privado');
    assert.equal(btn.attributes.disabled, undefined);
  });

  await t.test('Button en estado loading aplica aria-busy=true y disabled para evitar clics dobles', () => {
    const btn = renderButton({
      children: 'Enviar Propina',
      loading: true,
    });

    assert.equal(btn.attributes.disabled, true);
    assert.equal(btn.attributes['aria-busy'], 'true');
    assert.equal(btn.attributes['aria-disabled'], 'true');
    assert.equal(btn.textContents, 'Cargando...');
  });

  await t.test('BalanceChip genera elemento con role="status" y aria-live="polite"', () => {
    const chip = renderBalanceChip({ balance: 35 });
    assert.equal(chip.attributes.role, 'status');
    assert.equal(chip.attributes['aria-live'], 'polite');
    assert.equal(chip.attributes['data-low-balance'], true);
    assert.match(String(chip.attributes['aria-label']), /Saldo bajo/);
    assert.equal(chip.textContents, '35 créditos');
  });

  await t.test('StopStreamButton incluye atajo de teclado Alt+X y rol de alta visibilidad', () => {
    const stopBtn = renderStopStreamButton({
      onStop: () => {},
    });

    assert.equal(stopBtn.attributes['aria-keyshortcuts'], 'Alt+X');
    assert.match(String(stopBtn.attributes.class), /btn-danger/);
    assert.equal(stopBtn.textContents, 'FINALIZAR DIRECTO');
  });
});
