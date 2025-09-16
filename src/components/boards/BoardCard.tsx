import Link from "next/link";
import type { BoardSummary } from "@/lib/types";

interface BoardCardProps {
  board: BoardSummary;
}

export default function BoardCard({ board }: BoardCardProps) {
  return (
    <Link
      href={`/boards/${board.id}`}
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-900">{board.title}</h3>
        <span className="text-xs text-slate-400">
          更新 {board.lastMessageAt ? new Date(board.lastMessageAt).toLocaleString("ja-JP") : "未投稿"}
        </span>
      </div>
      {board.description ? (
        <p className="text-sm text-slate-600">{board.description}</p>
      ) : null}
      <div className="text-xs text-slate-500">投稿数 {board.messageCount}</div>
    </Link>
  );
}
