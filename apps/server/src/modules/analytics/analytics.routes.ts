import { Router } from "express";

import { protect } from "@/common/middleware/auth.middleware.js";

import { AnalyticsController } from "./analytics.controller.js";

const router = Router();

router.get(
  "/:pollId",

  protect,

  AnalyticsController.getPollAnalytics
);

router.get(
  "/public/:slug",

  AnalyticsController.getPublicResults
);

export default router;