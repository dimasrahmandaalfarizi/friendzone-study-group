import { GlobalChatMessage } from "@/types";

type SSEListener = (msg: GlobalChatMessage) => void;

const globalForSSE = globalThis as unknown as {
  __friendzoneSSEListeners?: Set<SSEListener>;
};

function getListeners(): Set<SSEListener> {
  if (!globalForSSE.__friendzoneSSEListeners) {
    globalForSSE.__friendzoneSSEListeners = new Set<SSEListener>();
  }
  return globalForSSE.__friendzoneSSEListeners;
}

export function subscribeGlobalChat(listener: SSEListener): () => void {
  const listeners = getListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function broadcastGlobalChat(msg: GlobalChatMessage): void {
  const listeners = getListeners();
  listeners.forEach((listener) => {
    try {
      listener(msg);
    } catch {
      // Ignore closed subscriber callbacks
    }
  });
}

export function getSSEClientCount(): number {
  return getListeners().size;
}
