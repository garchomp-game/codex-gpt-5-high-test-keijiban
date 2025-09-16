import BoardCard from "@/components/boards/BoardCard";
import CreateBoardForm from "@/components/boards/CreateBoardForm";
import { listBoardSummaries } from "@/server/boards";

export default async function BoardsPage() {
  const boards = listBoardSummaries();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">ボード一覧</h1>
        <p className="text-sm text-slate-600">参加可能なボードからチャットを開始しましょう。</p>
      </div>
      <CreateBoardForm />
      {boards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          まだボードがありません。新しいボードを作成してみましょう。
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {boards.map((board) => (
            <BoardCard key={board.id} board={board} />
          ))}
        </div>
      )}
    </div>
  );
}
