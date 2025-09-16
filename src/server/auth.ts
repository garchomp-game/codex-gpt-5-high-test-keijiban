import { createHash, randomUUID, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import {
  deleteSession,
  findSession,
  findUserByEmail,
  findUserById,
  saveUser,
  upsertSession
} from "@/server/db";
import type { SessionRecord, UserRecord } from "@/lib/types";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
}

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function hashPassword(password: string) {
  return createHash("sha256").update(password).digest("hex");
}

function verifyPassword(password: string, hash: string) {
  const computed = hashPassword(password);
  return timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
}

function toSessionUser(user: UserRecord): SessionUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName
  };
}

export function registerUser({
  email,
  password,
  displayName
}: {
  email: string;
  password: string;
  displayName: string;
}) {
  const existing = findUserByEmail(email);
  if (existing) {
    throw new AuthError("メールアドレスは既に登録されています", 409);
  }

  const user: UserRecord = {
    id: randomUUID(),
    email,
    passwordHash: hashPassword(password),
    displayName,
    createdAt: new Date().toISOString()
  };

  saveUser(user);
  return toSessionUser(user);
}

export function authenticateUser({
  email,
  password
}: {
  email: string;
  password: string;
}) {
  const user = findUserByEmail(email);
  if (!user) {
    throw new AuthError("認証情報が正しくありません", 401);
  }

  if (!verifyPassword(password, user.passwordHash)) {
    throw new AuthError("認証情報が正しくありません", 401);
  }

  return toSessionUser(user);
}

export function createSession(userId: string) {
  const session: SessionRecord = {
    token: randomUUID(),
    userId,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString()
  };
  upsertSession(session);
  return session;
}

export function destroySession(token: string) {
  deleteSession(token);
}

export function getUserFromSessionToken(token: string) {
  const session = findSession(token);
  if (!session) return null;
  const user = findUserById(session.userId);
  if (!user) return null;
  return toSessionUser(user);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("sessionToken")?.value;
  if (!token) return null;
  return getUserFromSessionToken(token);
}

export function requireUserFromRequest(req: NextRequest): SessionUser {
  const token = req.cookies.get("sessionToken")?.value;
  if (!token) {
    throw new AuthError("未認証です", 401);
  }
  const user = getUserFromSessionToken(token);
  if (!user) {
    throw new AuthError("セッションが無効です", 401);
  }
  return user;
}
