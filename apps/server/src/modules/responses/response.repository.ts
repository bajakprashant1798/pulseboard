import { ResponseModel } from "./response.model.js";

export class ResponseRepository {
  static async createResponse(
    data: any
  ) {
    return ResponseModel.create(data);
  }

  static async findPollResponses(
    pollId: string
  ) {
    return ResponseModel.find({
      poll: pollId,
    });
  }

  static async findExistingResponse(
    pollId: string,
    userId: string
  ) {
    return ResponseModel.findOne({
      poll: pollId,

      responder: userId,
    });
  }
}