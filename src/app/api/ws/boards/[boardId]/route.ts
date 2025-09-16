import { NextRequest } from "next/server";
import { AuthError, requireUserFromRequest } from "@/server/auth";
import { getBoardDetail } from "@/server/boards";
import { registerSocket } from "@/server/websocket";

export const runtime = "edge";

export async function GET(
  request: NextRequest,
  { params }: { params: { boardId: string } }
) {
  if (request.headers.get("upgrade") !== "websocket") {
    return new Response("Expected websocket", { status: 426 });
  }

  try {
    requireUserFromRequest(request);
  } catch (error) {
    if (error instanceof AuthError) {
      return new Response(error.message, { status: error.status });
    }
    console.error(error);
    return new Response("Unauthorized", { status: 401 });
  }

  const board = getBoardDetail(params.boardId);
  if (!board) {
    return new Response("Board not found", { status: 404 });
  }

  // @ts-ignore - WebSocketPair is provided by the runtime
  const pair = new WebSocketPair();
  const client = pair[0];
  const server = pair[1];

  server.accept();
  registerSocket(board.id, server);

  server.addEventListener("message", (event: MessageEvent) => {
    const { data } = event;
    if (data === "ping") {
      server.send("pong");
    }
  });

  return new Response(null, { status: 101, webSocket: client });
}
