import { ApiError } from "@/common/errors/ApiError.js";

import { PollRepository } from "@/modules/polls/poll.repository.js";

import { ResponseRepository } from "./response.repository.js";

import { getIO } from "@/socket/index.js";

import { SOCKET_EVENTS } from "@/socket/socket.events.js";

export class ResponseService {
  static async submitResponse(
    pollSlug: string,

    userId: string | undefined,

    data: any
  ) {
    const poll =
      await PollRepository.findBySlug(
        pollSlug
      );

    if (!poll) {
      throw new ApiError(
        404,
        "Poll not found"
      );
    }

    if (
      new Date() > poll.expiresAt
    ) {
      throw new ApiError(
        400,
        "Poll expired"
      );
    }

    if (
      poll.responseMode ===
        "authenticated" &&
      !userId
    ) {
      throw new ApiError(
        401,
        "Authentication required"
      );
    }

    if (
      poll.responseMode ===
        "anonymous" &&
      userId
    ) {
      throw new ApiError(
        400,
        "Only anonymous responses allowed"
      );
    }

    if (userId) {
      const existingResponse =
        await ResponseRepository.findExistingResponse(
          poll.id,
          userId
        );

      if (existingResponse) {
        throw new ApiError(
          409,
          "You already responded"
        );
      }
    }

    const response =
      await ResponseRepository.createResponse(
        {
          poll: poll.id,

          responder: userId,

          isAnonymous: !userId,

          answers: data.answers,
        }
      );

    const io = getIO();

    io.to(`poll:${poll.id}`).emit(
    SOCKET_EVENTS.RESPONSE_SUBMITTED,

    {
        pollId: poll.id,
    }
    );

    io.to(`poll:${poll.id}`).emit(
    SOCKET_EVENTS.ANALYTICS_UPDATED
    );

    return response;
  }
}