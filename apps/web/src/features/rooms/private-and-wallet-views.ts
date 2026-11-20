/**
 * apps/web/src/features/rooms/private-and-wallet-views.ts
 * Renderizadores accesibles de show privado (/private/session/[id]) y billetera TEST (/wallet) - Fase 8.C
 */

import type { PrivateSessionState, WalletSummary } from './types.ts';

export interface PrivateSessionViewProps {
  session: PrivateSessionState;
  creatorDisplayName: string;
}

export interface PrivateSessionViewOutput {
  html: string;
  isLowBalance: boolean;
  minutesRemaining: number;
}

export function renderPrivateSessionView(props: PrivateSessionViewProps): PrivateSessionViewOutput {
  const { session, creatorDisplayName } = props;

  const minutesRemaining = Math.max(0, Math.floor(session.viewerBalanceCredits / session.ratePerMinute));
  const isLowBalance = session.status === 'LOW_BALANCE_WARNING' || minutesRemaining <= 1;

  const html = `
    <div class="private-session-layout" data-session-id="${session.sessionId}">
      <header class="private-header">
        <div class="creator-badge">
          <h2>Show Privado Exclusivo con ${creatorDisplayName}</h2>
          <span class="live-indicator" aria-label="Sesión privada en curso">EN PRIVADO</span>
        </div>

        <div class="session-timer-panel" role="timer" aria-live="assertive" aria-atomic="true">
          <span class="timer-label">Tiempo transcurrido:</span>
          <span class="timer-value">${session.billedMinutes} min (${session.elapsedSeconds}s)</span>
        </div>

        <div class="session-rate-info">
          <span>Tarifa: <strong>${session.ratePerMinute} créditos TEST/min</strong></span>
        </div>
      </header>

      <main class="private-main-stage">
        <div class="private-video-mock ratio-16-9" role="region" aria-label="Transmisión privada bidireccional">
          <div class="webrtc-stream-placeholder">
            <span class="secure-stream-pill">🔒 Conexión Cifrada 1-a-1</span>
          </div>
        </div>

        ${
          isLowBalance
            ? `
            <div class="low-balance-alert" role="alert" aria-live="assertive">
              <strong>⚠️ Saldo bajo:</strong> Le quedan aproximadamente ${minutesRemaining} minuto(s) de show privado. Recargue créditos TEST para evitar la desconexión.
            </div>
          `
            : ''
        }

        <div class="private-controls-bar">
          <div class="balance-display" role="status" aria-label="Saldo restante: ${session.viewerBalanceCredits} créditos TEST">
            Saldo restante: <strong>${session.viewerBalanceCredits} créditos TEST</strong> (~${minutesRemaining} min)
          </div>

          <button type="button" class="btn btn-danger btn-end-private" data-action="terminate-private" aria-keyshortcuts="Alt+Q">
            Finalizar Show Privado (Alt+Q)
          </button>
        </div>
      </main>
    </div>
  `.trim();

  return {
    html,
    isLowBalance,
    minutesRemaining,
  };
}

export interface WalletViewProps {
  wallet: WalletSummary;
}

export function renderWalletView(props: WalletViewProps): { html: string } {
  const { wallet } = props;

  const faucetOptions = [
    { credits: 100, label: '100 créditos TEST' },
    { credits: 500, label: '500 créditos TEST (Recomendado)' },
    { credits: 1000, label: '1000 créditos TEST' },
  ];

  const transactionsHtml = wallet.transactions.length === 0
    ? `<p class="no-tx">Aún no hay transacciones en el historial.</p>`
    : wallet.transactions
        .map((tx) => {
          const isCredit = tx.direction === 'CREDIT';
          return `
            <tr class="tx-row ${isCredit ? 'tx-credit' : 'tx-debit'}">
              <td class="tx-desc">${tx.description}</td>
              <td class="tx-amount ${isCredit ? 'text-success' : 'text-danger'}">
                ${isCredit ? '+' : '-'}${tx.amountCredits}
              </td>
              <td class="tx-balance">${tx.balanceAfterCredits}</td>
              <td class="tx-date">${new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
            </tr>
          `.trim();
        })
        .join('\n');

  const html = `
    <div class="wallet-page-layout">
      <header class="wallet-header">
        <h1>Mi Billetera de Créditos TEST</h1>
        <p class="wallet-disclaimer">
          ⚠️ <strong>Modo Simulación:</strong> Los créditos TEST son 100% gratuitos y exclusivos para pruebas en la plataforma. No representan dinero real.
        </p>
      </header>

      <section class="wallet-balance-card" aria-labelledby="balance-heading">
        <h2 id="balance-heading">Saldo Disponible</h2>
        <div class="balance-number" role="status" aria-label="Saldo actual: ${wallet.balanceCredits} créditos TEST">
          <span>${wallet.balanceCredits}</span> <small>créditos TEST</small>
        </div>
      </section>

      <section class="wallet-faucet-section" aria-labelledby="faucet-heading">
        <h2 id="faucet-heading">Recargar Créditos Gratuitos (DEMO)</h2>
        <div class="faucet-options-grid">
          ${faucetOptions
            .map(
              (opt) => `
            <div class="faucet-option-card">
              <h3>${opt.credits} Créditos</h3>
              <p>Simulación instantánea</p>
              <button type="button" class="btn btn-primary" data-faucet-amount="${opt.credits}" aria-label="Cargar ${opt.credits} créditos TEST gratuitos">
                Recargar Gratis
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="wallet-history-section" aria-labelledby="history-heading">
        <h2 id="history-heading">Historial de Transacciones (Doble Entrada)</h2>
        <div class="table-responsive">
          <table class="wallet-ledger-table" aria-label="Tabla de movimientos de billetera">
            <thead>
              <tr>
                <th scope="col">Concepto</th>
                <th scope="col">Monto</th>
                <th scope="col">Saldo Resultante</th>
                <th scope="col">Hora</th>
              </tr>
            </thead>
            <tbody>
              ${transactionsHtml}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `.trim();

  return { html };
}
