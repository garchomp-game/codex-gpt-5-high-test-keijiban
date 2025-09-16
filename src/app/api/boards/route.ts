import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBoard, listBoardSummaries } from "@/server/boards";
import { AuthError, requireUserFromRequest } from "@/server/auth";

const createSchema = z.object({
  title: z.string().min(1).max(80),
  description: z.string().max(200).optional()
});

export async function GET(request: NextRequest) {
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
  const boards = listBoardSummaries();
  return NextResponse.json({ boards });
}

export async function POST(request: NextRequest) {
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

  const body = await request.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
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

  const board = createBoard({
    title: parsed.data.title,
    description: parsed.data.description,
    userId: user.id
  });

  return NextResponse.json({ board }, { status: 201 });
}
