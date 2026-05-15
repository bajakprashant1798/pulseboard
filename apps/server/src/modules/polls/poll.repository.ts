import { PollModel } from "./poll.model.js";

export class PollRepository {
  static async createPoll(data: any) {
    return PollModel.create(data);
  }

  static async findBySlug(slug: string) {
    return PollModel.findOne({ slug });
  }

  static async findByCreator(
    creatorId: string
  ) {
    return PollModel.find({
      creator: creatorId,
    });
  }

  static async findById(id: string) {
    return PollModel.findById(id);
  }

    static async publishPoll(
        pollId: string
    ) {
        return PollModel.findByIdAndUpdate(
            pollId,

            {
            isPublished: true,
            },

            {
            new: true,
            }
        );
    }
}