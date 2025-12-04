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
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const onDataUpdateRef = useRef(onDataUpdate);
  const isUnmountedRef = useRef(false);

  useEffect(() => {
    onDataUpdateRef.current = onDataUpdate;
  }, [onDataUpdate]);

  const cleanup = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (isUnmountedRef.current) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    if (wsRef.current?.readyState === WebSocket.CONNECTING) return;

    cleanup();

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      console.log("[WebSocket] Connecting to", wsUrl);
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        if (isUnmountedRef.current) return;
        console.log("[WebSocket] Connected successfully");
        setIsConnected(true);
        reconnectAttempts.current = 0;

        pingIntervalRef.current = setInterval(() => {
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: "ping" }));
          }
        }, 25000);
      };

      wsRef.current.onmessage = (event) => {
        if (isUnmountedRef.current) return;
        try {
          const message: WSMessage = JSON.parse(event.data);
          
          if (message.type === "pong" || message.type === "connected") {
            return;
          }

          setLastMessage(message);
          console.log("[WebSocket] Received:", message.type, message.payload);

          if (message.type === "data_update" && onDataUpdateRef.current && message.payload) {
            console.log("[WebSocket] Processing data update for:", message.payload.entity);
            onDataUpdateRef.current(
              message.payload.entity,
              message.payload.action,
              message.payload.data
            );
          }
        } catch (error) {
          console.error("[WebSocket] Error parsing message:", error);
        }
      };

      wsRef.current.onclose = (event) => {
        if (isUnmountedRef.current) return;
        console.log("[WebSocket] Disconnected, code:", event.code);
        setIsConnected(false);
        cleanup();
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
  }, [cleanup]);

  const scheduleReconnect = useCallback(() => {
    if (isUnmountedRef.current) return;
    
    const delay = Math.min(1000 * Math.pow(1.5, Math.min(reconnectAttempts.current, 10)), 30000);
    reconnectAttempts.current++;

    console.log(`[WebSocket] Reconnecting in ${Math.round(delay/1000)}s (attempt ${reconnectAttempts.current})`);

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  }, [connect]);

  const disconnect = useCallback(() => {
    cleanup();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, [cleanup]);

  const send = useCallback((type: string, payload?: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  useEffect(() => {
    isUnmountedRef.current = false;
    connect();
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        if (wsRef.current?.readyState !== WebSocket.OPEN) {
          console.log("[WebSocket] Page visible, reconnecting...");
          reconnectAttempts.current = 0;
          connect();
        }
      }
    };

    const handleOnline = () => {
      console.log("[WebSocket] Network online, reconnecting...");
      reconnectAttempts.current = 0;
      connect();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("online", handleOnline);

    return () => {
      isUnmountedRef.current = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("online", handleOnline);
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    lastMessage,
    send,
    reconnect: connect,
  };
}

export function useRealtimeSync(loadDataFunctions: Record<string, () => Promise<void>>) {
  const loadDataFunctionsRef = useRef(loadDataFunctions);
  
  useEffect(() => {
    loadDataFunctionsRef.current = loadDataFunctions;
  }, [loadDataFunctions]);

  const handleDataUpdate = useCallback(
    (entity: string, action: string, _data?: any) => {
      console.log(`[RealtimeSync] ${entity} ${action}`);
      
      const loadFn = loadDataFunctionsRef.current[entity];
      if (loadFn) {
        loadFn();
      } else {
        Object.values(loadDataFunctionsRef.current).forEach((fn) => fn());
      }
    },
    []
  );

  const { isConnected, reconnect } = useWebSocket(handleDataUpdate);

  return { isConnected, reconnect };
}
