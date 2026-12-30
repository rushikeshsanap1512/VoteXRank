import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { z } from "zod";

const listIdSchema = z.number().int().positive();

let io: Server | null = null;

function emitViewerCount(roomName: string, listId: number) {
  if (!io) return;
  const room = io.sockets.adapter.rooms.get(roomName);
  const count = room ? room.size : 0;
  io.to(roomName).emit("viewer-count", { listId, count });
}

export function initSocket(httpServer: HttpServer) {
  const allowedOrigin = process.env.FRONTEND_URL || "*";

  io = new Server(httpServer, {
    cors: {
      origin:
        allowedOrigin === "*" ? "*" : [allowedOrigin, "http://localhost:5173"],
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    socket.on("join-list", (listId: unknown) => {
      const parsed = listIdSchema.safeParse(listId);
      if (!parsed.success) return;
      const roomName = `list:${parsed.data}`;
      socket.join(roomName);
      emitViewerCount(roomName, parsed.data);
    });

    socket.on("leave-list", (listId: unknown) => {
      const parsed = listIdSchema.safeParse(listId);
      if (!parsed.success) return;
      const roomName = `list:${parsed.data}`;
      socket.leave(roomName);
      emitViewerCount(roomName, parsed.data);
    });

    socket.on("disconnecting", () => {
      for (const roomName of socket.rooms) {
        if (roomName.startsWith("list:")) {
          const listId = Number(roomName.slice(5));
          if (Number.isInteger(listId)) {
            const room = io?.sockets.adapter.rooms.get(roomName);
            const nextCount = Math.max(0, (room ? room.size : 1) - 1);
            io?.to(roomName).emit("viewer-count", { listId, count: nextCount });
          }
        }
      }
    });
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error("Socket.io is not initialized");
  }
  return io;
}
