import { Schema, model } from "mongoose";

import {
  IAnswer,
  IResponse,
} from "./response.types.js";

const answerSchema =
  new Schema<IAnswer>(
    {
      questionId: {
        type: Schema.Types.ObjectId,

        required: true,
      },

      selectedOptionId: {
        type: Schema.Types.ObjectId,

        required: true,
      },
    },

    {
      _id: false,
    }
  );

const responseSchema =
  new Schema<IResponse>({
    poll: {
      type: Schema.Types.ObjectId,

      ref: "Poll",

      required: true,
    },

    responder: {
      type: Schema.Types.ObjectId,

      ref: "User",
    },

    isAnonymous: {
      type: Boolean,

      default: true,
    },

    answers: {
      type: [answerSchema],

      validate: [
        (val: IAnswer[]) =>
          val.length > 0,

        "At least one answer required",
      ],
    },

    submittedAt: {
      type: Date,

      default: Date.now,
    },
  });

export const ResponseModel =
  model<IResponse>(
    "Response",
    responseSchema
  );