import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUserFromRequest } from "@/server/auth";
import { getBoardDetail } from "@/server/boards";
import { broadcast } from "@/server/websocket";
import { createMessage, paginateMessages } from "@/server/messages";

const createSchema = z.object({
  body: z.string().min(1).max(1000)
});

export async function GET(
  request: NextRequest,
  { params }: { params: { boardId: string } }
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

  const cursor = request.nextUrl.searchParams.get("cursor") ?? undefined;
  const { messages, nextCursor } = paginateMessages(board.id, cursor);
  return NextResponse.json({ messages, nextCursor, board, user });
}

export async function POST(
  request: NextRequest,
  { params }: { params: { boardId: string } }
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

  const body = await request.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "メッセージを入力してください",
          details: parsed.error.flatten()
        }
      },
      { status: 422 }
    );
  }

  const message = createMessage({
    boardId: board.id,
    body: parsed.data.body,
    authorId: user.id
  });

  broadcast(board.id, { type: "message:new", payload: message });

  return NextResponse.json({ message }, { status: 201 });
}
