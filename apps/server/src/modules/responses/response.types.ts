import { Types } from "mongoose";

export interface IAnswer {
  questionId: Types.ObjectId;

  selectedOptionId: Types.ObjectId;
}

export interface IResponse {
  poll: Types.ObjectId;

  responder?: Types.ObjectId;

  isAnonymous: boolean;

  answers: IAnswer[];

  submittedAt: Date;
}