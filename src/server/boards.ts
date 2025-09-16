import { randomUUID } from "crypto";
import {
  findBoardById,
  findUserById,
  insertBoard,
  listBoards,
  updateBoardRecord,
  deleteBoardRecord
} from "@/server/db";
import { listMessages } from "@/server/messages";
import type {
  BoardDetail,
  BoardRecord,
  BoardSummary
} from "@/lib/types";

function mapToSummary(board: BoardRecord): BoardSummary {
  const messages = listMessages(board.id);
  const lastMessage = messages[messages.length - 1];
  return {
    id: board.id,
    title: board.title,
    description: board.description,
    updatedAt: board.updatedAt,
    messageCount: messages.length,
    lastMessageAt: lastMessage?.createdAt
  };
}

function mapToDetail(board: BoardRecord): BoardDetail {
  const owner = findUserById(board.createdBy);
  return {
    ...mapToSummary(board),
    createdAt: board.createdAt,
    createdBy: owner
      ? { id: owner.id, displayName: owner.displayName }
      : { id: board.createdBy, displayName: "不明" }
  };
}

export function listBoardSummaries(): BoardSummary[] {
  return listBoards().map(mapToSummary);
}

export function getBoardDetail(boardId: string) {
  const board = findBoardById(boardId);
  return board ? mapToDetail(board) : null;
}

export function createBoard({
  title,
  description,
  userId
}: {
  title: string;
  description?: string;
  userId: string;
}) {
  const now = new Date().toISOString();
  const board: BoardRecord = {
    id: randomUUID(),
    title,
    description,
    createdAt: now,
    updatedAt: now,
    createdBy: userId
  };
  insertBoard(board);
  return mapToDetail(board);
}

export function updateBoard(boardId: string, payload: Partial<BoardRecord>) {
  const updated = updateBoardRecord(boardId, {
    ...payload,
    updatedAt: new Date().toISOString()
  });
  return updated ? mapToDetail(updated) : null;
}

export function deleteBoard(boardId: string) {
  deleteBoardRecord(boardId);
}
