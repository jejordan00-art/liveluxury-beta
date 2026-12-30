import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { RateLimitBucket, applySecurityHeaders, readJsonBodyCanonical, sendJsonCanonical } from './http-transport-helpers.ts';

describe('Fase 73 Real Refactoring — Canonical HTTP Transport Helpers', () => {
  it('enforces exact rate limit per IP and resets cleanly', () => {
    const bucket = new RateLimitBucket();
    assert.equal(bucket.check('127.0.0.1', 2), true);
    assert.equal(bucket.check('127.0.0.1', 2), true);
    assert.equal(bucket.check('127.0.0.1', 2), false);
    bucket.reset();
    assert.equal(bucket.check('127.0.0.1', 2), true);
  });

  it('parses valid JSON, rejects invalid JSON, and blocks oversized payloads', async () => {
    const mockReqOk = new EventEmitter() as any;
    const pOk = readJsonBodyCanonical(mockReqOk, 1024);
    mockReqOk.emit('data', Buffer.from('{"ok":true}'));
    mockReqOk.emit('end');
    assert.deepEqual(await pOk, { ok: true });

    const mockReqBad = new EventEmitter() as any;
    const pBad = readJsonBodyCanonical(mockReqBad, 1024);
    mockReqBad.emit('data', Buffer.from('{bad_json'));
    mockReqBad.emit('end');
    await assert.rejects(pBad, /INVALID_JSON/);

    const mockReqBig = new EventEmitter() as any;
    mockReqBig.destroy = (err: Error) => mockReqBig.emit('error', err);
    const pBig = readJsonBodyCanonical(mockReqBig, 10);
    mockReqBig.emit('data', Buffer.from('0123456789ABCDEF'));
    await assert.rejects(pBig, /PAYLOAD_TOO_LARGE/);
  });

  it('applies OWASP security headers and serializes JSON responses deterministically', () => {
    const headers: Record<string, string> = {};
    let writtenStatus = 0;
    let writtenBody = '';
    const mockRes = {
      setHeader: (k: string, v: string) => { headers[k] = v; },
      writeHead: (status: number, h: Record<string, string>) => { writtenStatus = status; Object.assign(headers, h); },
      end: (chunk: string) => { writtenBody = chunk; }
    } as any;

    applySecurityHeaders(mockRes, 'https://liveluxury.co');
    assert.equal(headers['X-Content-Type-Options'], 'nosniff');
    assert.equal(headers['X-Frame-Options'], 'DENY');
    assert.equal(headers['Access-Control-Allow-Origin'], 'https://liveluxury.co');
    assert.equal(headers['Permissions-Policy'], 'geolocation=(), microphone=(self), camera=(self)');
    assert.match(headers['Content-Security-Policy'], /object-src 'none'/);

    sendJsonCanonical(mockRes, 201, { status: 'ok', refactored: true });
    assert.equal(writtenStatus, 201);
    assert.equal(headers['Cache-Control'], 'no-store, private');
    assert.equal(writtenBody, '{"status":"ok","refactored":true}');
  });
});
