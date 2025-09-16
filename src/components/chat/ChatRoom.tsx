"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { MessageDetail } from "@/lib/types";
import { clsx } from "clsx";

interface ChatRoomProps {
  boardId: string;
  currentUserId: string;
  initialMessages: MessageDetail[];
}

type MessageState = MessageDetail & { optimistic?: boolean };

type IncomingEvent =
  | { type: "message:new"; payload: MessageDetail }
  | { type: "message:delete"; payload: { id: string } }
  | { type: "user:presence"; payload: { count: number } };

export default function ChatRoom({
  boardId,
  currentUserId,
  initialMessages
}: ChatRoomProps) {
  const [messages, setMessages] = useState<MessageState[]>(initialMessages);
  const [presence, setPresence] = useState(1);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">(
    "connecting"
  );
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const socket = new WebSocket(
      `${protocol}://${window.location.host}/api/ws/boards/${boardId}`
    );

    let alive = true;

    socket.addEventListener("open", () => {
      if (!alive) return;
      setStatus("connected");
    });

    socket.addEventListener("close", () => {
      if (!alive) return;
      setStatus("disconnected");
    });

    socket.addEventListener("error", () => {
      if (!alive) return;
      setStatus("disconnected");
    });

    socket.addEventListener("message", (event) => {
      if (!alive) return;
      try {
        const data = JSON.parse(event.data) as IncomingEvent;
        if (data.type === "message:new") {
          setMessages((prev) => {
            const exists = prev.some((item) => item.id === data.payload.id);
            if (exists) {
              return prev;
            }
            const withoutOptimistic = prev.filter(
              (item) =>
                !item.optimistic ||
                item.body !== data.payload.body ||
                item.author.id !== data.payload.author.id
            );
            return [...withoutOptimistic, data.payload];
          });
        } else if (data.type === "message:delete") {
          setMessages((prev) =>
            prev.filter((item) => item.id !== data.payload.id)
          );
        } else if (data.type === "user:presence") {
          setPresence(data.payload.count);
        }
      } catch (err) {
        console.error("Failed to parse ws message", err);
      }
    });

    return () => {
      alive = false;
      socket.close();
    };
  }, [boardId]);

  useEffect(() => {
    const element = listRef.current;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
  }, [messages]);

  const handleSubmit = async () => {
    if (!body.trim()) return;
    setError(null);
    const tempId = `temp-${Date.now()}`;
    const optimistic: MessageState = {
      id: tempId,
      boardId,
      body,
      createdAt: new Date().toISOString(),
      author: { id: currentUserId, displayName: "あなた" },
      optimistic: true
    };
    setMessages((prev) => [...prev, optimistic]);
    setBody("");
    try {
      setSending(true);
      const res = await fetch(`/api/boards/${boardId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: optimistic.body })
      });
      if (!res.ok) {
        throw new Error("メッセージ送信に失敗しました");
      }
    } catch (err) {
      setError((err as Error).message);
      setMessages((prev) => prev.filter((item) => item.id !== tempId));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const messageGroups = useMemo(() => {
    return messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [messages]);

  return (
    <div className="flex h-[70vh] flex-col rounded-3xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3">
        <div className="text-sm text-slate-500">
          接続状態: <span className="font-medium text-slate-700">{status}</span>
        </div>
        <div className="text-sm text-slate-500">参加中: {presence} 人</div>
      </div>
      <div
        ref={listRef}
        className="flex-1 space-y-4 overflow-y-auto px-6 py-4"
        aria-live="polite"
      >
        {messageGroups.length === 0 ? (
          <div className="text-center text-sm text-slate-500">
            まだメッセージはありません。最初の投稿をしてみましょう。
          </div>
        ) : (
          messageGroups.map((message) => (
            <div key={message.id} className="flex flex-col text-sm">
              <span className="text-xs text-slate-400">
                {new Date(message.createdAt).toLocaleString("ja-JP")}
              </span>
              <div
                className={clsx(
                  "mt-1 inline-flex max-w-lg rounded-2xl px-4 py-2",
                  message.author.id === currentUserId
                    ? "self-end bg-brand text-white"
                    : "self-start bg-slate-100 text-slate-800",
                  message.optimistic && "opacity-70"
                )}
              >
                <div>
                  <div className="text-xs font-semibold">
                    {message.author.id === currentUserId
                      ? "あなた"
                      : message.author.displayName}
                  </div>
                  <p className="whitespace-pre-wrap text-sm">{message.body}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="border-t border-slate-200 px-6 py-4">
        <div className="space-y-3">
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            placeholder="メッセージを入力..."
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={sending || !body.trim()}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              送信
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
