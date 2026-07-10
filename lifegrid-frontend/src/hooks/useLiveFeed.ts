import { useEffect, useRef } from "react";
import { useRealtimeStore } from "@/store/realtimeStore";
import type { WsMessage } from "@/types";

const RECONNECT_DELAY_MS = 2500;

export function useLiveFeed(enabled: boolean) {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const applySensorUpdate = useRealtimeStore((s) => s.applySensorUpdate);
  const addIncident = useRealtimeStore((s) => s.addIncident);
  const patchIncident = useRealtimeStore((s) => s.patchIncident);
  const setConnected = useRealtimeStore((s) => s.setConnected);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    function connect() {
      if (cancelled) return;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const socket = new WebSocket(`${protocol}//${window.location.host}/ws/live`);
      socketRef.current = socket;

      socket.onopen = () => setConnected(true);

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as WsMessage;
          if (msg.type === "sensor_update") {
            applySensorUpdate(msg);
          } else if (msg.type === "incident_created") {
            addIncident(msg.incident);
          } else if (msg.type === "incident_updated") {
            patchIncident(msg.incident);
          }
        } catch {
          // ignore malformed frame
        }
      };

      socket.onclose = () => {
        setConnected(false);
        if (!cancelled) {
          reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };

      socket.onerror = () => {
        socket.close();
      };
    }

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      socketRef.current?.close();
    };
  }, [enabled, applySensorUpdate, addIncident, patchIncident, setConnected]);
}
