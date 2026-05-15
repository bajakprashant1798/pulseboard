import { Router } from "express";

import { ResponseController } from "./response.controller.js";

import { optionalAuth } from "@/common/middleware/optionalAuth.middleware.js";

import { validate } from "@/common/middleware/validate.middleware.js";

import { submitResponseSchema } from "./response.validation.js";

const router = Router();

router.post(
  "/:slug",

  optionalAuth,

  validate(submitResponseSchema),

  ResponseController.submitResponse
);

export default router;