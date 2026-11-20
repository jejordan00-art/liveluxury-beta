/**
 * apps/api/src/engagement/engagement-engine.ts
 * Motor de engagement sobre el ledger: menú de propinas (Chaturbate/Stripchat), metas de sala,
 * ranking de aportantes, club de fans mensual y calendario de pagos semanales.
 * Todo movimiento de dinero pasa por LedgerEngine.processTip (doble entrada e idempotencia).
 */
import { LedgerEngine } from '../ledger/ledger-engine.ts';
import type { EngineResult, FanClubConfig, LeaderboardEntry, PayoutPreview, RoomGoal, TipMenuItem } from './types.ts';

const MAX_MENU_ITEMS = 20;
const MAX_PRICE = 100_000;
const FAN_CLUB_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

interface RoomState {
  ownerId: string;
  menu: TipMenuItem[];
  goal?: RoomGoal;
  totals: Map<string, { displayName: string; anonymous: boolean; total: number }>;
}

const fail = (status: number, code: string, message: string): EngineResult<never> => ({ ok: false, status, code, message });

export class EngagementEngine {
  private readonly ledger: LedgerEngine;
  private readonly rooms: Map<string, RoomState> = new Map();
  private readonly fanClubs: Map<string, FanClubConfig> = new Map(); // ownerId -> config
  private readonly memberships: Map<string, number> = new Map(); // `${ownerId}:${userId}` -> expira (ms)
  private readonly minPayoutCredits: number;

  constructor(ledger: LedgerEngine, minPayoutCredits = 100) {
    this.ledger = ledger;
    this.minPayoutCredits = minPayoutCredits;
  }

  private ensureRoom(roomId: string, ownerId: string): RoomState | undefined {
    const existing = this.rooms.get(roomId);
    if (existing) return existing.ownerId === ownerId ? existing : undefined;
    const created: RoomState = { ownerId, menu: [], totals: new Map() };
    this.rooms.set(roomId, created);
    return created;
  }

  // ---------- Menú de propinas ----------
  public setTipMenu(roomId: string, ownerId: string, items: Array<{ label: string; price: number }>): EngineResult<TipMenuItem[]> {
    const room = this.ensureRoom(roomId, ownerId);
    if (!room) return fail(403, 'NOT_ROOM_OWNER', 'Solo la modelo de la sala puede configurarla.');
    if (!Array.isArray(items) || items.length > MAX_MENU_ITEMS) return fail(400, 'INVALID_MENU', `El menú admite hasta ${MAX_MENU_ITEMS} ítems.`);
    const clean: TipMenuItem[] = [];
    for (const [i, it] of items.entries()) {
      const label = typeof it?.label === 'string' ? it.label.trim().slice(0, 80) : '';
      if (!label || !Number.isInteger(it.price) || it.price <= 0 || it.price > MAX_PRICE) {
        return fail(400, 'INVALID_MENU', 'Cada ítem necesita nombre y precio entero positivo.');
      }
      clean.push({ id: `item-${i + 1}`, label, price: it.price });
    }
    room.menu = clean;
    return { ok: true, status: 200, data: clean };
  }

  public getTipMenu(roomId: string): TipMenuItem[] {
    return this.rooms.get(roomId)?.menu ?? [];
  }

  // ---------- Meta de sala ----------
  public setGoal(roomId: string, ownerId: string, description: string, target: number): EngineResult<RoomGoal> {
    const room = this.ensureRoom(roomId, ownerId);
    if (!room) return fail(403, 'NOT_ROOM_OWNER', 'Solo la modelo de la sala puede configurarla.');
    const text = typeof description === 'string' ? description.trim().slice(0, 140) : '';
    if (!text || !Number.isInteger(target) || target <= 0 || target > 10_000_000) {
      return fail(400, 'INVALID_GOAL', 'La meta necesita descripción y un objetivo entero positivo.');
    }
    room.goal = { description: text, target, progress: 0 };
    return { ok: true, status: 200, data: room.goal };
  }

  public getGoal(roomId: string): RoomGoal | undefined {
    return this.rooms.get(roomId)?.goal;
  }

  // ---------- Propinas (libres o por ítem del menú) ----------
  public tip(input: {
    roomId: string; senderId: string; senderName: string; amount: number; idempotencyKey: string; anonymous?: boolean;
  }): EngineResult<{ transactionId: string; goal?: RoomGoal; goalJustReached: boolean }> {
    const room = this.rooms.get(input.roomId);
    if (!room) return fail(404, 'ROOM_NOT_CONFIGURED', 'La sala no está configurada para propinas.');
    const r = this.ledger.processTip({
      senderUserId: input.senderId, recipientUserId: room.ownerId, amount: input.amount,
      roomId: input.roomId, idempotencyKey: input.idempotencyKey,
    });
    if (!r.transaction) return fail(r.status, 'TIP_FAILED', r.error ?? 'No se pudo procesar la propina.');
    let goalJustReached = false;
    // 201 = movimiento nuevo; 200 = repetición idempotente: no se vuelve a contar.
    if (r.status === 201) {
      const prev = room.totals.get(input.senderId);
      room.totals.set(input.senderId, {
        displayName: input.senderName,
        anonymous: Boolean(input.anonymous),
        total: (prev?.total ?? 0) + input.amount,
      });
      if (room.goal && !room.goal.reachedAt) {
        room.goal.progress += input.amount;
        if (room.goal.progress >= room.goal.target) {
          room.goal.reachedAt = new Date().toISOString();
          goalJustReached = true;
        }
      }
    }
    return { ok: true, status: r.status, data: { transactionId: r.transaction.id, goal: room.goal, goalJustReached } };
  }

  public buyMenuItem(input: {
    roomId: string; senderId: string; senderName: string; itemId: string; idempotencyKey: string; anonymous?: boolean;
  }): EngineResult<{ transactionId: string; item: TipMenuItem; goalJustReached: boolean }> {
    const room = this.rooms.get(input.roomId);
    const item = room?.menu.find(m => m.id === input.itemId);
    if (!room || !item) return fail(404, 'ITEM_NOT_FOUND', 'El ítem del menú no existe.');
    const r = this.tip({ ...input, amount: item.price });
    if (!r.ok) return r;
    return { ok: true, status: r.status, data: { transactionId: r.data.transactionId, item, goalJustReached: r.data.goalJustReached } };
  }

  // ---------- Ranking ----------
  public getLeaderboard(roomId: string, limit = 10): LeaderboardEntry[] {
    const room = this.rooms.get(roomId);
    if (!room) return [];
    return [...room.totals.values()]
      .sort((a, b) => b.total - a.total)
      .slice(0, Math.max(1, Math.min(limit, 50)))
      .map((e, i) => ({ rank: i + 1, displayName: e.anonymous ? 'Anónimo' : e.displayName, total: e.total }));
  }

  // ---------- Club de fans ----------
  public setFanClub(ownerId: string, priceCredits: number): EngineResult<FanClubConfig> {
    if (!Number.isInteger(priceCredits) || priceCredits <= 0 || priceCredits > MAX_PRICE) {
      return fail(400, 'INVALID_PRICE', 'El precio mensual debe ser un entero positivo.');
    }
    const cfg = { priceCredits };
    this.fanClubs.set(ownerId, cfg);
    return { ok: true, status: 200, data: cfg };
  }

  public joinFanClub(userId: string, ownerId: string, idempotencyKey: string, now = Date.now()): EngineResult<{ expiresAt: string }> {
    const cfg = this.fanClubs.get(ownerId);
    if (!cfg) return fail(404, 'NO_FAN_CLUB', 'Esta modelo no tiene club de fans.');
    const r = this.ledger.processTip({
      senderUserId: userId, recipientUserId: ownerId, amount: cfg.priceCredits,
      roomId: `fanclub:${ownerId}`, idempotencyKey,
    });
    if (!r.transaction) return fail(r.status, 'FAN_CLUB_PAYMENT_FAILED', r.error ?? 'No se pudo procesar el pago.');
    const key = `${ownerId}:${userId}`;
    if (r.status === 201) {
      const base = Math.max(now, this.memberships.get(key) ?? 0); // renovar suma días, no los pierde
      this.memberships.set(key, base + FAN_CLUB_DAYS * DAY_MS);
    }
    return { ok: true, status: r.status, data: { expiresAt: new Date(this.memberships.get(key) ?? now).toISOString() } };
  }

  public isFan(userId: string, ownerId: string, now = Date.now()): boolean {
    return (this.memberships.get(`${ownerId}:${userId}`) ?? 0) > now;
  }

  // ---------- Pagos semanales (vista previa, sin dinero real) ----------
  /** Próximo martes 00:00 UTC (como el ciclo semanal de Stripchat). */
  public static nextPayoutDate(now = new Date()): Date {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const daysUntilTuesday = (2 - d.getUTCDay() + 7) % 7 || 7;
    d.setUTCDate(d.getUTCDate() + daysUntilTuesday);
    return d;
  }

  public payoutPreview(userId: string, now = new Date()): PayoutPreview {
    const available = this.ledger.getWalletBalance(userId).availableCredits;
    return {
      userId,
      availableCredits: available,
      minimumCredits: this.minPayoutCredits,
      eligible: available >= this.minPayoutCredits,
      nextPayoutDate: EngagementEngine.nextPayoutDate(now).toISOString(),
      note: 'Vista previa en créditos TEST: los pagos reales siguen deshabilitados hasta tener proveedor y aprobación legal.',
    };
  }
}
