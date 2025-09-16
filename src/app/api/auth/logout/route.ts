import { NextRequest, NextResponse } from "next/server";
import { destroySession } from "@/server/auth";

export async function POST(request: NextRequest) {
  const token = request.cookies.get("sessionToken")?.value;
  if (token) {
    destroySession(token);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set("sessionToken", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });
  return response;
}
