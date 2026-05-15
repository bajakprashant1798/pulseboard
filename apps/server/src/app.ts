import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "@/common/middleware/error.middleware.js";

import { env } from "./config/env.js";

import authRoutes from "@/modules/auth/auth.routes.js";
import pollRoutes from "@/modules/polls/poll.routes.js";
import responseRoutes from "@/modules/responses/response.routes.js";
import analyticsRoutes from "@/modules/analytics/analytics.routes.js";

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.use(helmet());

app.use(compression());

app.use(cookieParser());

app.use(express.json());

app.set("trust proxy", 1);

app.use(express.urlencoded({ extended: true }));

app.get("/", (_, res) => {
  res.send("PulseBoard API Running");
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/polls", pollRoutes);
app.use("/api/v1/responses", responseRoutes);
app.use("/api/v1/analytics", analyticsRoutes);

app.use(errorMiddleware);

export default app;