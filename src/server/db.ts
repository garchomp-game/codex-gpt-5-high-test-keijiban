import { createHash, randomUUID } from "crypto";
import {
  BoardRecord,
  MessageRecord,
  SessionRecord,
  UserRecord
} from "@/lib/types";

interface Database {
  users: UserRecord[];
  boards: BoardRecord[];
  messages: MessageRecord[];
  sessions: SessionRecord[];
}

declare global {
  // eslint-disable-next-line no-var
  var __keijibanDb: Database | undefined;
}

function createInitialDb(): Database {
  const now = new Date().toISOString();
  const seedPasswordHash = createHash("sha256")
    .update("demo1234")
    .digest("hex");

  const seedUser: UserRecord = {
    id: randomUUID(),
    email: "demo@example.com",
    passwordHash: seedPasswordHash,
    displayName: "デモユーザー",
    createdAt: now
  };

  const seedBoard: BoardRecord = {
    id: randomUUID(),
    title: "はじめての掲示板",
    description: "Keijiban へようこそ。ここでリアルタイムチャットを試しましょう。",
    createdAt: now,
    updatedAt: now,
    createdBy: seedUser.id
  };

  const seedMessage: MessageRecord = {
    id: randomUUID(),
    boardId: seedBoard.id,
    body: "この掲示板はデモ用です。自由に投稿してみてください！",
    authorId: seedUser.id,
    createdAt: now
  };

  return {
    users: [seedUser],
    boards: [seedBoard],
    messages: [seedMessage],
    sessions: []
  };
}

const db = (global.__keijibanDb = global.__keijibanDb ?? createInitialDb());

export function saveUser(user: UserRecord) {
  db.users.push(user);
}

export function findUserByEmail(email: string) {
  return db.users.find((user) => user.email === email);
}

export function findUserById(id: string) {
  return db.users.find((user) => user.id === id);
}

export function upsertSession(session: SessionRecord) {
  const index = db.sessions.findIndex((item) => item.token === session.token);
  if (index >= 0) {
    db.sessions[index] = session;
  } else {
    db.sessions.push(session);
  }
}

export function findSession(token: string) {
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return undefined;
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    deleteSession(token);
    return undefined;
  }
  return session;
}

export function deleteSession(token: string) {
  db.sessions = db.sessions.filter((item) => item.token !== token);
}

export function listBoards(): BoardRecord[] {
  return [...db.boards].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function findBoardById(id: string) {
  return db.boards.find((board) => board.id === id);
}

export function insertBoard(board: BoardRecord) {
  db.boards.push(board);
}

export function updateBoardRecord(id: string, changes: Partial<BoardRecord>) {
  const index = db.boards.findIndex((board) => board.id === id);
  if (index === -1) return undefined;
  const updated = { ...db.boards[index], ...changes };
  db.boards[index] = updated;
  return updated;
}

export function deleteBoardRecord(id: string) {
  db.boards = db.boards.filter((board) => board.id !== id);
  db.messages = db.messages.filter((message) => message.boardId !== id);
}

export function listMessagesByBoard(boardId: string) {
  return db.messages
    .filter((message) => message.boardId === boardId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function insertMessage(message: MessageRecord) {
  db.messages.push(message);
}

export function findMessage(boardId: string, messageId: string) {
  return db.messages.find(
    (message) => message.boardId === boardId && message.id === messageId
  );
}

export function deleteMessageRecord(messageId: string) {
  db.messages = db.messages.filter((message) => message.id !== messageId);
}

export { db };
