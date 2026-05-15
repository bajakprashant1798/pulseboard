import dotenv from "dotenv";

dotenv.config();

import { z } from "zod";

const envSchema = z.object({
  PORT: z.string(),

  NODE_ENV: z.string(),

  MONGO_URI: z.string(),

  JWT_ACCESS_SECRET: z.string(),

  JWT_REFRESH_SECRET: z.string(),

  CLIENT_URL: z.string(),
});

export const env = envSchema.parse(process.env);