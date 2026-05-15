import { Request, Response } from "express";

import { asyncHandler } from "@/common/utils/asyncHandler.js";

import { ApiResponse } from "@/common/utils/ApiResponse.js";

import { ResponseService } from "./response.service.js";

export class ResponseController {
  static submitResponse =
    asyncHandler(
      async (
        req: Request,
        res: Response
      ) => {
        const response =
          await ResponseService.submitResponse(
            req.params.slug as string,

            req.user?.userId,

            req.body
          );

        return res.status(201).json(
          new ApiResponse(
            true,
            "Response submitted successfully",
            response
          )
        );
      }
    );
}