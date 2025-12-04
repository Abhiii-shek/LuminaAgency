import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";

interface WSMessage {
  type: string;
  payload?: any;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: "/ws" });

    this.wss.on("connection", (ws: WebSocket) => {
      console.log("[WebSocket] Client connected");
      this.clients.add(ws);

      ws.on("message", (data: Buffer) => {
        try {
          const message: WSMessage = JSON.parse(data.toString());
          this.handleMessage(ws, message);
        } catch (error) {
          console.error("[WebSocket] Error parsing message:", error);
        }
      });

      ws.on("close", () => {
        console.log("[WebSocket] Client disconnected");
        this.clients.delete(ws);
      });

      ws.on("error", (error) => {
        console.error("[WebSocket] Error:", error);
        this.clients.delete(ws);
      });

      ws.send(JSON.stringify({ type: "connected", payload: { timestamp: Date.now() } }));
    });

    console.log("[WebSocket] Server initialized");
  }

  private handleMessage(ws: WebSocket, message: WSMessage) {
    switch (message.type) {
      case "ping":
        ws.send(JSON.stringify({ type: "pong", payload: { timestamp: Date.now() } }));
        break;
      case "subscribe":
        break;
      default:
        console.log("[WebSocket] Unknown message type:", message.type);
    }
  }

  broadcast(type: string, payload?: any) {
    const message = JSON.stringify({ type, payload, timestamp: Date.now() });
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  broadcastDataUpdate(entity: string, action: "create" | "update" | "delete", data?: any) {
    this.broadcast("data_update", { entity, action, data });
  }
}

export const wsManager = new WebSocketManager();
