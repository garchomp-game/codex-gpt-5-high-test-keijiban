import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, createSession, registerUser } from "@/server/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(1).max(50)
});

export async function POST(request: NextRequest) {
  const data = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(data);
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

  try {
    const user = registerUser(parsed.data);
    const session = createSession(user.id);
    const response = NextResponse.json({ user });
    response.cookies.set("sessionToken", session.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24
    });
    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          error: {
            code: "AUTH_REGISTER_FAILED",
            message: error.message
          }
        },
        { status: error.status }
      );
    }
    console.error(error);
    return NextResponse.json(
      {
        error: {
          code: "UNKNOWN",
          message: "登録処理で予期せぬエラーが発生しました"
        }
      },
      { status: 500 }
    );
  }
}
