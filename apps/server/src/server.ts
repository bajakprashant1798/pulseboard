import http from "http";

import app from "./app.js";

import { env } from "@/config/env.js";

import { connectDB } from "@/config/db.js";

import { initializeSocket } from "@/socket/index.js";

const startServer = async () => {
  try {
    await connectDB();

    const server =
      http.createServer(app);

    initializeSocket(server);

    server.listen(env.PORT, () => {
      console.log(
        `Server running on port ${env.PORT}`
      );
    });
  } catch (error) {
    console.error(error);

    process.exit(1);
  }
};

startServer();