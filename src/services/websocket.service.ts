import { WebSocket, WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '../utils/jwt';
import { WSClient, WSMessage } from '../types/websocket';

class WebSocketService {
  private wss: WebSocketServer;
  private clients: Map<string, WSClient>;

  constructor(server: any) {
    this.wss = new WebSocketServer({ server });
    this.clients = new Map();
    this.initialize();
  }

  private initialize() {
    this.wss.on('connection', (ws: WebSocket) => {
      const clientId = uuidv4();
      const client: WSClient = {
        id: clientId,
        ws,
        subscriptions: new Set(),
      };

      this.clients.set(clientId, client);

      ws.on('message', (message: string) => this.handleMessage(clientId, message));

      ws.on('close', () => {
        this.clients.delete(clientId);
      });

      // Enviar ID de cliente
      ws.send(JSON.stringify({ type: 'connected', payload: { clientId } }));
    });
  }

  private handleMessage(clientId: string, message: string) {
    try {
      const client = this.clients.get(clientId);
      if (!client) return;

      const data: WSMessage = JSON.parse(message);

      switch (data.type) {
        case 'subscribe':
          if (typeof data.payload === 'string') {
            client.subscriptions.add(data.payload);
          }
          break;

        case 'unsubscribe':
          if (typeof data.payload === 'string') {
            client.subscriptions.delete(data.payload);
          }
          break;

        default:
          console.warn('Mensaje no reconocido:', data);
      }
    } catch (error) {
      console.error('Error al procesar mensaje:', error);
    }
  }

  public authenticate(clientId: string, token: string) {
    try {
      const client = this.clients.get(clientId);
      if (!client) return;

      const payload = verifyToken(token);
      client.userId = payload.userId;

      client.ws.send(JSON.stringify({
        type: 'authenticated',
        payload: { userId: payload.userId },
      }));
    } catch (error) {
      console.error('Error al autenticar cliente:', error);
    }
  }

  public broadcast(type: string, payload: unknown, filter?: (client: WSClient) => boolean) {
    const message = JSON.stringify({ type, payload });

    this.clients.forEach((client) => {
      if (filter && !filter(client)) return;
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    });
  }

  public broadcastToSubscribers(channel: string, type: string, payload: unknown) {
    this.broadcast(type, payload, (client) => client.subscriptions.has(channel));
  }
}

export default WebSocketService; 