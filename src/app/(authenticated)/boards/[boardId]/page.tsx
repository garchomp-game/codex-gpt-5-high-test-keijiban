import { notFound } from "next/navigation";
import ChatRoom from "@/components/chat/ChatRoom";
import { getBoardDetail } from "@/server/boards";
import { getCurrentUser } from "@/server/auth";
import { listMessages } from "@/server/messages";

interface BoardPageProps {
  params: { boardId: string };
}

export default async function BoardPage({ params }: BoardPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    notFound();
  }
  const board = getBoardDetail(params.boardId);
  if (!board) {
    notFound();
  }
  const messages = listMessages(board.id);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-slate-900">{board.title}</h1>
        {board.description ? (
          <p className="text-sm text-slate-600">{board.description}</p>
        ) : null}
        <p className="text-xs text-slate-400">
          作成者: {board.createdBy.displayName} / 作成日: {new Date(board.createdAt).toLocaleString("ja-JP")}
        </p>
      </div>
      <ChatRoom
        boardId={board.id}
        currentUserId={user.id}
        initialMessages={messages}
      />
    </div>
  );
}
