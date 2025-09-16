import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireUserFromRequest } from "@/server/auth";
import { getBoardDetail } from "@/server/boards";
import { broadcast } from "@/server/websocket";
import { deleteMessage } from "@/server/messages";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { boardId: string; messageId: string } }
) {
  let user;
  try {
    user = requireUserFromRequest(request);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: { code: "AUTH_REQUIRED", message: error.message } },
        { status: error.status }
      );
    }
    throw error;
  }

  const board = getBoardDetail(params.boardId);
  if (!board) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "ボードが見つかりません" } },
      { status: 404 }
    );
  }

  const deleted = deleteMessage(board.id, params.messageId, user.id);
  if (!deleted) {
    return NextResponse.json(
      {
        error: {
          code: "FORBIDDEN",
          message: "メッセージを削除できません"
        }
      },
      { status: 403 }
    );
  }

  broadcast(board.id, {
    type: "message:delete",
    payload: { id: params.messageId }
  });

  return NextResponse.json({ ok: true });
}
