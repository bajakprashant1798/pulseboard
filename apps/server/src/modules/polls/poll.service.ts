import { nanoid } from "nanoid";

import { PollRepository } from "./poll.repository.js";
import { ApiError } from "@/common/errors/ApiError.js";

export class PollService {
  static async createPoll(
    userId: string,
    data: any
  ) {
    const slug = nanoid(10);

    const poll =
      await PollRepository.createPoll({
        ...data,

        creator: userId,

        slug,
      });

    return poll;
  }

  static async getUserPolls(
    userId: string
  ) {
    return PollRepository.findByCreator(
      userId
    );
  }

  static async getPollBySlug(
    slug: string
  ) {
    return PollRepository.findBySlug(slug);
  }

  static async publishPoll(
  pollId: string,

  userId: string
) {
  const poll =
    await PollRepository.findById(
      pollId
    );

  if (!poll) {
    throw new ApiError(
      404,
      "Poll not found"
    );
  }

  if (
    poll.creator.toString() !== userId
  ) {
    throw new ApiError(
      403,
      "Unauthorized"
    );
  }

  return PollRepository.publishPoll(
    pollId
  );
}

}