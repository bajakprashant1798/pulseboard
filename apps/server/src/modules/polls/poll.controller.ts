import { Request, Response } from "express";

import { asyncHandler } from "@/common/utils/asyncHandler.js";

import { ApiResponse } from "@/common/utils/ApiResponse.js";

import { PollService } from "./poll.service.js";

export class PollController {
  static createPoll = asyncHandler(
    async (req: Request, res: Response) => {
      const poll =
        await PollService.createPoll(
          req.user!.userId,
          req.body
        );

      return res.status(201).json(
        new ApiResponse(
          true,
          "Poll created successfully",
          poll
        )
      );
    }
  );

  static getMyPolls = asyncHandler(
    async (req: Request, res: Response) => {
      const polls =
        await PollService.getUserPolls(
          req.user!.userId
        );

      return res.status(200).json(
        new ApiResponse(
          true,
          "Polls fetched successfully",
          polls
        )
      );
    }
  );

  static getPublicPoll = asyncHandler(
    async (req: Request, res: Response) => {
      const poll =
        await PollService.getPollBySlug(
          req.params.slug as string
        );

      return res.status(200).json(
        new ApiResponse(
          true,
          "Poll fetched successfully",
          poll
        )
      );
    }
  );

  static publishPoll = asyncHandler(
    async (req: Request, res: Response) => {
        const poll =
        await PollService.publishPoll(
            req.params.pollId as string,

            req.user!.userId
        );

        return res.status(200).json(
        new ApiResponse(
            true,
            "Poll published successfully",
            poll
        )
        );
    }
  );
}