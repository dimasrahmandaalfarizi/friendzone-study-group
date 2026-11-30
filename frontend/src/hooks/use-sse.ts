"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { GlobalChatMessage } from "@/types";

const FALLBACK_SSE_URL = "/api/v1/chat/global/stream";

export function useGlobalChatSSE(streamUrl: string) {
  const [messages, setMessages] = useState<GlobalChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const usedFallbackRef = useRef(false);

  const appendUnique = useCallback((incoming: GlobalChatMessage) => {
    setMessages((prev) => {
      if (incoming.id && prev.some((m) => m.id === incoming.id)) {
        return prev;
      }
      return [...prev, incoming];
    });
  }, []);

  const connectToUrl = useCallback(
    (targetUrl: string) => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      try {
        const es = new EventSource(targetUrl);
        eventSourceRef.current = es;

        es.addEventListener("connected", () => {
          setIsConnected(true);
          setError(null);
        });

        es.addEventListener("message", (event) => {
          try {
            const newMsg: GlobalChatMessage = JSON.parse(event.data);
            appendUnique(newMsg);
          } catch (e) {
            console.error("Failed to parse SSE message JSON", e);
          }
        });

        es.onerror = () => {
          setIsConnected(false);
          if (
            !usedFallbackRef.current &&
            targetUrl !== FALLBACK_SSE_URL
          ) {
            usedFallbackRef.current = true;
            es.close();
            connectToUrl(FALLBACK_SSE_URL);
            return;
          }
          setError("Koneksi stream terputus. Mencoba menghubungkan kembali...");
        };
      } catch (e: any) {
        setError(e.message || "Gagal menghubungkan ke SSE Stream");
        setIsConnected(false);
      }
    },
    [appendUnique]
  );

  useEffect(() => {
    usedFallbackRef.current = false;
    connectToUrl(streamUrl || FALLBACK_SSE_URL);

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [streamUrl, connectToUrl]);

  const setInitialMessages = useCallback((initial: GlobalChatMessage[]) => {
    setMessages(initial);
  }, []);

  return {
    messages,
    isConnected,
    error,
    setInitialMessages,
  };
}
