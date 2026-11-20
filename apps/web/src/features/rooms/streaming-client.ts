/**
 * apps/web/src/features/rooms/streaming-client.ts
 * Cliente frontend WebRTC LiveKit con manejo de conexión, reconexión automática y estados de sala - Fase 12.C
 */

import { StreamingController } from '../../../../api/src/streaming/streaming-controller.ts';
import type { JoinRoomResult, LiveStreamStatus } from '../../../../api/src/streaming/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';

export type ConnectionState = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'FAILED';

export interface StreamingClientConfig {
  maxReconnectAttempts?: number;
  reconnectDelayMs?: number;
}

export class StreamingClient {
  private controller: StreamingController;
  private connectionState: ConnectionState = 'DISCONNECTED';
  private currentRoomId: string | null = null;
  private currentToken: string | null = null;
  private currentRoomStatus: LiveStreamStatus = 'ACTIVE';
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number;

  constructor(controller?: StreamingController, config: StreamingClientConfig = {}) {
    this.controller = controller ?? new StreamingController();
    this.maxReconnectAttempts = config.maxReconnectAttempts ?? 3;
  }

  public getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  public getCurrentRoomId(): string | null {
    return this.currentRoomId;
  }

  public getCurrentRoomStatus(): LiveStreamStatus {
    return this.currentRoomStatus;
  }

  /**
   * Se conecta a la sala de transmisión obteniendo el token efímero del backend
   */
  public async connect(
    roomId: string,
    session: AuthSessionPayload,
    participantName?: string
  ): Promise<ApiResponse<JoinRoomResult> | ApiErrorResponse> {
    this.connectionState = 'CONNECTING';
    this.currentRoomId = roomId;

    const res = this.controller.handleJoinRoom(roomId, session, participantName);
    if (!res.body.success) {
      this.connectionState = 'FAILED';
      return res.body;
    }

    this.currentToken = res.body.data.token;
    this.currentRoomStatus = res.body.data.status;
    this.connectionState = 'CONNECTED';
    this.reconnectAttempts = 0;

    return res.body;
  }

  /**
   * Simula una reconexión controlada cuando ocurre una pérdida transitoria de red
   */
  public async handleNetworkDrop(session: AuthSessionPayload): Promise<boolean> {
    if (!this.currentRoomId) {
      return false;
    }

    this.connectionState = 'RECONNECTING';

    while (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts += 1;

      // Intentar refrescar el token de sala
      const res = this.controller.handleJoinRoom(this.currentRoomId, session);
      if (res.body.success) {
        this.currentToken = res.body.data.token;
        this.currentRoomStatus = res.body.data.status;
        this.connectionState = 'CONNECTED';
        this.reconnectAttempts = 0;
        return true;
      }
    }

    this.connectionState = 'FAILED';
    return false;
  }

  /**
   * Desconexión segura de la sala
   */
  public disconnect(): void {
    this.connectionState = 'DISCONNECTED';
    this.currentToken = null;
    this.currentRoomId = null;
    this.reconnectAttempts = 0;
  }
}
