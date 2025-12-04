import { useEffect, useRef, useCallback, useState } from "react";

interface WSMessage {
  type: string;
  payload?: any;
  timestamp?: number;
}

type DataUpdateHandler = (entity: string, action: string, data?: any) => void;

export function useWebSocket(onDataUpdate?: DataUpdateHandler) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WSMessage | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log("[WebSocket] Connected");
        setIsConnected(true);
        reconnectAttempts.current = 0;
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          setLastMessage(message);

          if (message.type === "data_update" && onDataUpdate && message.payload) {
            onDataUpdate(
              message.payload.entity,
              message.payload.action,
              message.payload.data
            );
          }
        } catch (error) {
          console.error("[WebSocket] Error parsing message:", error);
        }
      };

      wsRef.current.onclose = () => {
        console.log("[WebSocket] Disconnected");
        setIsConnected(false);
        scheduleReconnect();
      };

      wsRef.current.onerror = (error) => {
        console.error("[WebSocket] Error:", error);
        setIsConnected(false);
      };
    } catch (error) {
      console.error("[WebSocket] Connection error:", error);
      scheduleReconnect();
    }
  }, [onDataUpdate]);

  const scheduleReconnect = useCallback(() => {
    if (reconnectAttempts.current >= maxReconnectAttempts) {
      console.log("[WebSocket] Max reconnect attempts reached");
      return;
    }

    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
    reconnectAttempts.current++;

    console.log(`[WebSocket] Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current})`);

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  }, [connect]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const send = useCallback((type: string, payload?: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    isConnected,
    lastMessage,
    send,
    reconnect: connect,
  };
}

export function useRealtimeSync(loadDataFunctions: Record<string, () => Promise<void>>) {
  const handleDataUpdate = useCallback(
    (entity: string, action: string, _data?: any) => {
      console.log(`[RealtimeSync] ${entity} ${action}`);
      
      const loadFn = loadDataFunctions[entity];
      if (loadFn) {
        loadFn();
      } else {
        Object.values(loadDataFunctions).forEach((fn) => fn());
      }
    },
    [loadDataFunctions]
  );

  const { isConnected, reconnect } = useWebSocket(handleDataUpdate);

  return { isConnected, reconnect };
}
