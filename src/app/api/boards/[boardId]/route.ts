import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteBoard,
  getBoardDetail,
  updateBoard
} from "@/server/boards";
import { AuthError, requireUserFromRequest } from "@/server/auth";

const updateSchema = z.object({
  title: z.string().min(1).max(80).optional(),
  description: z.string().max(200).optional()
});

export async function GET(
  request: NextRequest,
  { params }: { params: { boardId: string } }
) {
  try {
    requireUserFromRequest(request);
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
  return NextResponse.json({ board });
}

export async function PUT(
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

  if (board.createdBy.id !== user.id) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "ボードを編集する権限がありません" } },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "入力内容を確認してください",
          details: parsed.error.flatten()
        }
      },
      { status: 422 }
    );
  }

  const updated = updateBoard(params.boardId, parsed.data);
  return NextResponse.json({ board: updated });
}

export async function DELETE(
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

  if (board.createdBy.id !== user.id) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "ボードを削除する権限がありません" } },
      { status: 403 }
    );
  }

  deleteBoard(params.boardId);
  return NextResponse.json({ ok: true });
}
