import type { MessageDetail } from "@/lib/types";

type BoardSocket = WebSocket;

type ServerEvent =
  | { type: "message:new"; payload: MessageDetail }
  | { type: "message:delete"; payload: { id: string } }
  | { type: "user:presence"; payload: { count: number } };

declare global {
  // eslint-disable-next-line no-var
  var __keijibanWsRegistry: Map<string, Set<BoardSocket>> | undefined;
}

const registry: Map<string, Set<BoardSocket>> =
  (global.__keijibanWsRegistry = global.__keijibanWsRegistry ?? new Map());

function getChannel(boardId: string) {
  let channel = registry.get(boardId);
  if (!channel) {
    channel = new Set();
    registry.set(boardId, channel);
  }
  return channel;
}

export function registerSocket(boardId: string, socket: BoardSocket) {
  const channel = getChannel(boardId);
  channel.add(socket);
  broadcast(boardId, {
    type: "user:presence",
    payload: { count: channel.size }
  });

  socket.addEventListener("close", () => {
    const set = getChannel(boardId);
    set.delete(socket);
    broadcast(boardId, {
      type: "user:presence",
      payload: { count: set.size }
    });
  });

  socket.addEventListener("error", () => {
    const set = getChannel(boardId);
    set.delete(socket);
  });
}

export function broadcast(boardId: string, event: ServerEvent) {
  const channel = getChannel(boardId);
  const payload = JSON.stringify(event);
  channel.forEach((socket) => {
    try {
      socket.send(payload);
    } catch (error) {
      console.error("Failed to send ws message", error);
    }
  });
}
