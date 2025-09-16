export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
}

export interface BoardRecord {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface MessageRecord {
  id: string;
  boardId: string;
  body: string;
  authorId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface BoardSummary {
  id: string;
  title: string;
  description?: string;
  lastMessageAt?: string;
  messageCount: number;
  updatedAt: string;
}

export interface BoardDetail extends BoardSummary {
  createdAt: string;
  createdBy: {
    id: string;
    displayName: string;
  };
}

export interface MessageDetail {
  id: string;
  boardId: string;
  body: string;
  author: {
    id: string;
    displayName: string;
  };
  createdAt: string;
  updatedAt?: string;
}
