import { randomUUID } from "crypto";
import {
  deleteMessageRecord,
  findMessage,
  insertMessage,
  listMessagesByBoard,
  updateBoardRecord
} from "@/server/db";
import type { MessageDetail, MessageRecord } from "@/lib/types";
import { findUserById } from "@/server/db";

const PAGE_SIZE = 30;

function mapToDetail(message: MessageRecord): MessageDetail {
  const author = findUserById(message.authorId);
  return {
    id: message.id,
    boardId: message.boardId,
    body: message.body,
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
    author: author
      ? { id: author.id, displayName: author.displayName }
      : { id: message.authorId, displayName: "不明" }
  };
}

export function listMessages(boardId: string) {
  return listMessagesByBoard(boardId).map(mapToDetail);
}

export function paginateMessages(boardId: string, cursor?: string) {
  const messages = listMessagesByBoard(boardId);
  if (!cursor) {
    const slice = messages.slice(-PAGE_SIZE);
    return {
      messages: slice.map(mapToDetail),
      nextCursor: slice.length === PAGE_SIZE ? slice[0].id : undefined
    };
  }

  const index = messages.findIndex((message) => message.id === cursor);
  const start = Math.max(0, index - PAGE_SIZE);
  const slice = messages.slice(start, index);
  return {
    messages: slice.map(mapToDetail),
    nextCursor: start > 0 ? messages[start - 1]?.id : undefined
  };
}

export function createMessage({
  boardId,
  body,
  authorId
}: {
  boardId: string;
  body: string;
  authorId: string;
}) {
  const now = new Date().toISOString();
  const message: MessageRecord = {
    id: randomUUID(),
    boardId,
    body,
    authorId,
    createdAt: now
  };
  insertMessage(message);
  updateBoardRecord(boardId, { updatedAt: now });
  return mapToDetail(message);
}

export function deleteMessage(boardId: string, messageId: string, requesterId: string) {
  const existing = findMessage(boardId, messageId);
  if (!existing) {
    return false;
  }
  if (existing.authorId !== requesterId) {
    return false;
  }
  deleteMessageRecord(messageId);
  return true;
}
