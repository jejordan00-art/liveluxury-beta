/**
 * apps/api/src/http/server-kit.ts
 * Utilidades HTTP: lectura de JSON con límite, rate limiting, CORS con lista blanca y sesión.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { AuthEngine } from '../auth/auth-engine.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

export const MAX_BODY_BYTES = 64 * 1024;

export class RateLimiter {
  private hits = new Map<string, number[]>();
  private readonly max: number;
  private readonly windowMs: number;
  constructor(max: number, windowMs: number) {
    this.max = max;
    this.windowMs = windowMs;
  }
  public allow(key: string, now = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter(t => now - t < this.windowMs);
    if (recent.length >= this.max) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}

export function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Cuerpo demasiado grande'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? (JSON.parse(text) as Record<string, unknown>) : {});
      } catch {
        reject(Object.assign(new Error('JSON inválido'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

export function sendJson(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(body));
}

/** Devuelve el origen permitido o undefined. En producción CORS_ORIGIN es obligatorio (lista separada por comas). */
export function allowedOrigin(origin: string | undefined, env = process.env): string | undefined {
  const list = (env.CORS_ORIGIN ?? (env.NODE_ENV === 'production' ? '' : 'http://localhost:5173,http://localhost:3000'))
    .split(',').map(s => s.trim()).filter(Boolean);
  return origin && list.includes(origin) ? origin : undefined;
}

export function sessionFromRequest(req: IncomingMessage, auth: AuthEngine): AuthSessionPayload | undefined {
  const bearer = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : undefined;
  const cookie = /(?:^|;\s*)platform_session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const token = bearer ?? cookie;
  if (!token) return undefined;
  const v = auth.verifySessionToken(token);
  return v.valid ? v.payload : undefined;
}
