import { Router } from "express";

import { PollController } from "./poll.controller.js";

import { protect } from "@/common/middleware/auth.middleware.js";

import { validate } from "@/common/middleware/validate.middleware.js";

import { createPollSchema } from "./poll.validation.js";

const router = Router();

router.post(
  "/",

  protect,

  validate(createPollSchema),

  PollController.createPoll
);

router.get(
  "/me",

  protect,

  PollController.getMyPolls
);

router.get(
  "/:slug",

  PollController.getPublicPoll
);

router.patch(
  "/publish/:pollId",

  protect,

  PollController.publishPoll
);

export default router;