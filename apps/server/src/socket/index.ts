import { Server } from "socket.io";

import { Server as HttpServer } from "http";

import { env } from "@/config/env.js";

import { SOCKET_EVENTS } from "./socket.events.js";

let io: Server;

export const initializeSocket = (
  server: HttpServer
) => {
  io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,

      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(
      `Socket connected: ${socket.id}`
    );

    socket.on(
      SOCKET_EVENTS.JOIN_POLL,

      (pollId: string) => {
        socket.join(`poll:${pollId}`);

        console.log(
          `Socket joined poll:${pollId}`
        );
      }
    );

    socket.on("disconnect", () => {
      console.log(
        `Socket disconnected: ${socket.id}`
      );
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error(
      "Socket.io not initialized"
    );
  }

  return io;
};