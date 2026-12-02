import { createHash } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';

export interface WsClient89 {
  id: string;
  userId: string;
  role: string;
  channelId: string;
  socket: Duplex;
}

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

export function encodeWsTextFrame(text: string): Buffer {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  if (len < 126) {
    const out = Buffer.allocUnsafe(2 + len);
    out[0] = 0x81;
    out[1] = len;
    payload.copy(out, 2);
    return out;
  }
  if (len < 65536) {
    const out = Buffer.allocUnsafe(4 + len);
    out[0] = 0x81;
    out[1] = 126;
    out.writeUInt16BE(len, 2);
    payload.copy(out, 4);
    return out;
  }
  const out = Buffer.allocUnsafe(10 + len);
  out[0] = 0x81;
  out[1] = 127;
  out.writeBigUInt64BE(BigInt(len), 2);
  payload.copy(out, 10);
  return out;
}

export function decodeWsFrames(buffer: Buffer): { messages: string[]; closeRequested: boolean; remaining: Buffer } {
  const messages: string[] = [];
  let closeRequested = false;
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const first = buffer[offset];
    const second = buffer[offset + 1];
    const opcode = first & 0x0f;
    const masked = (second & 0x80) !== 0;
    let payloadLen = second & 0x7f;
    let headerLen = 2;

    if (payloadLen === 126) {
      if (offset + 4 > buffer.length) break;
      payloadLen = buffer.readUInt16BE(offset + 2);
      headerLen = 4;
    } else if (payloadLen === 127) {
      if (offset + 10 > buffer.length) break;
      payloadLen = Number(buffer.readBigUInt64BE(offset + 2));
      headerLen = 10;
    }

    const maskLen = masked ? 4 : 0;
    const totalLen = headerLen + maskLen + payloadLen;
    if (offset + totalLen > buffer.length) break;

    if (opcode === 0x08) {
      closeRequested = true;
      offset += totalLen;
      continue;
    }
    if (opcode === 0x01 || opcode === 0x00) {
      const payloadStart = offset + headerLen + maskLen;
      const data = Buffer.from(buffer.subarray(payloadStart, payloadStart + payloadLen));
      if (masked) {
        const maskKey = buffer.subarray(offset + headerLen, offset + headerLen + 4);
        for (let i = 0; i < data.length; i += 1) {
          data[i] ^= maskKey[i % 4];
        }
      }
      messages.push(data.toString('utf8'));
    }
    offset += totalLen;
  }

  return { messages, closeRequested, remaining: buffer.subarray(offset) };
}

export class RealtimeChatWsBroker89 {
  private readonly clients = new Map<string, WsClient89>();
  private seq = 1;

  acceptUpgrade(
    req: IncomingMessage,
    socket: Duplex,
    userId: string,
    role: string,
    channelId: string,
    onMessage: (client: WsClient89, rawText: string) => void,
  ): WsClient89 | null {
    const key = req.headers['sec-websocket-key'];
    if (!key || Array.isArray(key)) {
      socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
      socket.destroy();
      return null;
    }
    const accept = createHash('sha1').update(`${key}${WS_MAGIC}`).digest('base64');
    socket.write(
      [
        'HTTP/1.1 101 Switching Protocols',
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Accept: ${accept}`,
        '\r\n',
      ].join('\r\n'),
    );

    const client: WsClient89 = {
      id: `ws-${this.seq++}`,
      userId,
      role,
      channelId,
      socket,
    };
    this.clients.set(client.id, client);

    let pending = Buffer.alloc(0);
    socket.on('data', (chunk: Buffer) => {
      pending = Buffer.concat([pending, chunk]);
      const parsed = decodeWsFrames(pending);
      pending = parsed.remaining;
      for (const msg of parsed.messages) {
        onMessage(client, msg);
      }
      if (parsed.closeRequested) {
        this.removeClient(client.id);
        socket.end();
      }
    });
    socket.on('close', () => this.removeClient(client.id));
    socket.on('error', () => this.removeClient(client.id));

    return client;
  }

  removeClient(clientId: string): void {
    this.clients.delete(clientId);
  }

  broadcastToChannel(channelId: string, payload: unknown): number {
    const frame = encodeWsTextFrame(JSON.stringify(payload));
    let count = 0;
    for (const client of this.clients.values()) {
      if (client.channelId === channelId && !client.socket.destroyed) {
        client.socket.write(frame);
        count += 1;
      }
    }
    return count;
  }

  getConnectedCount(channelId?: string): number {
    if (!channelId) return this.clients.size;
    let count = 0;
    for (const c of this.clients.values()) {
      if (c.channelId === channelId) count += 1;
    }
    return count;
  }
}
