import type { WebSocket } from "ws";

export type WSMessageType = 'subscribe' | 'unsubscribe' | 'alert';

export interface WSMessage {
  type: WSMessageType;
  payload: any;
}

export interface WSClient {
  id: string;
  userId?: string;
  ws: WebSocket;
  subscriptions: Set<string>;
} 