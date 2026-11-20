/**
 * apps/api/src/engagement/types.ts
 * Funciones de engagement tomadas de las plataformas líderes: menú de propinas, metas de sala,
 * ranking de aportantes, club de fans y vista previa de pagos semanales (créditos TEST).
 */
export interface TipMenuItem { id: string; label: string; price: number }
export interface RoomGoal { description: string; target: number; progress: number; reachedAt?: string }
export interface LeaderboardEntry { rank: number; displayName: string; total: number }
export interface FanClubConfig { priceCredits: number }
export interface PayoutPreview {
  userId: string;
  availableCredits: number;
  minimumCredits: number;
  eligible: boolean;
  nextPayoutDate: string;
  note: string;
}
export type EngineResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; code: string; message: string };
