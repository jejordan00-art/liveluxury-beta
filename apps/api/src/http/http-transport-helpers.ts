import type { IncomingMessage, ServerResponse } from 'node:http';

export interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export class RateLimitBucket {
  private readonly store = new Map<string, RateLimitEntry>();

  public check(ip: string, maxRequestsPerMin?: number): boolean {
    const maxReq = maxRequestsPerMin ?? parseInt(process.env.RATE_LIMIT_MAX_PER_MIN || '120', 10);
    const now = Date.now();
    const record = this.store.get(ip);
    if (!record || now > record.resetAt) {
      this.store.set(ip, { count: 1, resetAt: now + 60000 });
      return true;
    }
    if (record.count >= maxReq) {
      return false;
    }
    record.count += 1;
    return true;
  }

  public reset(): void {
    this.store.clear();
  }
}

export function applySecurityHeaders(res: ServerResponse, corsOrigin?: string): void {
  const allowedOrigin = corsOrigin || process.env.CORS_ORIGIN || (process.env.NODE_ENV === 'production' ? 'https://liveluxury.co' : '*');
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function readJsonBodyCanonical(req: IncomingMessage, maxBodyBytes = 1024 * 1024): Promise<any> {
  return new Promise((resolve, reject) => {
    let data = '';
    let size = 0;
    req.on('data', (chunk: Buffer | string) => {
      size += typeof chunk === 'string' ? Buffer.byteLength(chunk) : chunk.length;
      if (size > maxBodyBytes) {
        req.destroy(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

export function sendJsonCanonical(res: ServerResponse, status: number, body: unknown, extraHeaders?: Record<string, string>): void {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store, private', ...(extraHeaders || {}) });
  res.end(JSON.stringify(body));
}
