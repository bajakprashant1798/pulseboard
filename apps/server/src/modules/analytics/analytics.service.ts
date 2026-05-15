import { ApiError } from "@/common/errors/ApiError.js";

import { PollRepository } from "@/modules/polls/poll.repository.js";

import { ResponseModel } from "@/modules/responses/response.model.js";

export class AnalyticsService {
  static async getPollAnalytics(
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

    const responses =
      await ResponseModel.find({
        poll: pollId,
      });

    const totalResponses =
      responses.length;

    const questions =
      poll.questions.map((question) => {
        const options =
          question.options.map(
            (option) => {
              let votes = 0;

              responses.forEach(
                (response) => {
                  response.answers.forEach(
                    (answer) => {
                      if (
                        answer.selectedOptionId.toString() ===
                        option._id?.toString()
                      ) {
                        votes++;
                      }
                    }
                  );
                }
              );

              return {
                optionId:
                  option._id?.toString(),

                text: option.text,

                votes,
              };
            }
          );

        return {
          questionId:
            question._id?.toString(),

          question:
            question.question,

          options,
        };
      });

    return {
      totalResponses,

      questions,
    };
  }

  static async getPublicResults(
  slug: string
) {
  const poll =
    await PollRepository.findBySlug(
      slug
    );

  if (!poll) {
    throw new ApiError(
      404,
      "Poll not found"
    );
  }

  if (!poll.isPublished) {
    throw new ApiError(
      403,
      "Results not published yet"
    );
  }

  return this.getPollAnalytics(
    poll.id,

    poll.creator.toString()
  );
}
}