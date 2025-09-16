import { NextRequest, NextResponse } from "next/server";
import { getUserFromSessionToken } from "@/server/auth";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("sessionToken")?.value;
  if (!token) {
    return NextResponse.json({ authenticated: false });
  }
  const user = getUserFromSessionToken(token);
  if (!user) {
    return NextResponse.json({ authenticated: false });
  }
  return NextResponse.json({ authenticated: true, user });
}
