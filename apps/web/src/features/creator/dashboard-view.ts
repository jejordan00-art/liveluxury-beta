/**
 * Renderizador de Dashboard de Creador (/creator/dashboard) - Fase 6.B
 * Interfaz accesible para modelos con métricas en tiempo real, estado de verificación y tarifas.
 */

import type { CreatorDashboardStats } from './types.ts';
import { CreatorEngine } from './creator-engine.ts';

export interface DashboardViewOutput {
  title: string;
  creatorGreeting: string;
  kycBadge: {
    statusText: string;
    variant: 'success' | 'warning' | 'danger';
    canBroadcast: boolean;
  };
  kpiCards: Array<{
    id: string;
    label: string;
    value: string;
    hint: string;
  }>;
  studioAction: {
    label: string;
    targetUrl: string;
    isEnabled: boolean;
    disabledReason?: string;
  };
  rateConfiguration: {
    currentRate: number;
    creatorEarningsPerMin: number;
    platformFeePerMin: number;
    splitDisplayText: string;
  };
}

export function renderCreatorDashboard(
  creatorName: string,
  stats: CreatorDashboardStats
): DashboardViewOutput {
  const isApproved = stats.kycStatus === 'APPROVED';
  const split = CreatorEngine.calculateRateSplit(stats.currentPrivateRate);

  const kycBadge = isApproved
    ? {
        statusText: 'Identidad y KYC Verificado',
        variant: 'success' as const,
        canBroadcast: true,
      }
    : {
        statusText: 'Verificación de Identidad Pendiente',
        variant: 'warning' as const,
        canBroadcast: false,
      };

  return {
    title: 'Panel de Creador | Streaming Colombia',
    creatorGreeting: `Bienvenida, ${creatorName}`,
    kycBadge,
    kpiCards: [
      {
        id: 'kpi-earnings',
        label: 'Ganancias Netas',
        value: `${stats.totalNetEarnings.toLocaleString()} créditos TEST`,
        hint: 'Saldo neto acumulado disponible',
      },
      {
        id: 'kpi-private-min',
        label: 'Minutos en Privado',
        value: `${stats.privateMinutesTotal} min`,
        hint: 'Tiempo total facturado en sesiones 1-a-1',
      },
      {
        id: 'kpi-public-tips',
        label: 'Propinas en Público',
        value: `${stats.publicTipsTotal.toLocaleString()} créditos TEST`,
        hint: 'Recibidas en sala abierta',
      },
      {
        id: 'kpi-followers',
        label: 'Seguidores',
        value: stats.followersTotal.toLocaleString(),
        hint: 'Espectadores suscritos a tu perfil',
      },
    ],
    studioAction: {
      label: 'Entrar al Estudio de Transmisión',
      targetUrl: '/creator/studio',
      isEnabled: isApproved,
      disabledReason: isApproved
        ? undefined
        : 'Tu documentación KYC está en revisión. No puedes transmitir hasta ser aprobada.',
    },
    rateConfiguration: {
      currentRate: stats.currentPrivateRate,
      creatorEarningsPerMin: split.creatorCut,
      platformFeePerMin: split.platformCut,
      splitDisplayText: `De cada ${stats.currentPrivateRate} créditos por minuto, recibes ${split.creatorCut} (80%) y la plataforma deduce ${split.platformCut} (20%).`,
    },
  };
}
