import { z } from "zod";

export const createPollSchema = z.object({
  title: z.string().min(3),

  description: z.string().optional(),

  responseMode: z.enum([
    "anonymous",
    "authenticated",
    "both",
  ]),

  expiresAt: z.string(),

  questions: z
    .array(
      z.object({
        question: z.string().min(1),

        required: z.boolean(),

        options: z
          .array(
            z.object({
              text: z.string().min(1),
            })
          )
          .min(2),
      })
    )
    .min(1),
});