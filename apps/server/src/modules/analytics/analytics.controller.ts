import { Request, Response } from "express";

import { asyncHandler } from "@/common/utils/asyncHandler.js";

import { ApiResponse } from "@/common/utils/ApiResponse.js";

import { AnalyticsService } from "./analytics.service.js";

export class AnalyticsController {
  static getPollAnalytics =
    asyncHandler(
      async (
        req: Request,
        res: Response
      ) => {
        const analytics =
          await AnalyticsService.getPollAnalytics(
            req.params.pollId as string,

            req.user!.userId
          );

        return res.status(200).json(
          new ApiResponse(
            true,
            "Analytics fetched successfully",
            analytics
          )
        );
      }
    );

    static getPublicResults =
  asyncHandler(
    async (
      req: Request,
      res: Response
    ) => {
      const results =
        await AnalyticsService.getPublicResults(
          req.params.slug as string
        );

      return res.status(200).json(
        new ApiResponse(
          true,
          "Public results fetched",
          results
        )
      );
    }
  );
}