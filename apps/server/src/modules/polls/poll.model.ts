import { Schema, model } from "mongoose";

import {
  IPoll,
  IPollOption,
  IPollQuestion,
} from "./poll.types.js";

const optionSchema =
  new Schema<IPollOption>(
    {
      text: {
        type: String,

        required: true,

        trim: true,
      },
    },

    {
      _id: true,
    }
  );

const questionSchema =
  new Schema<IPollQuestion>(
    {
      question: {
        type: String,

        required: true,

        trim: true,
      },

      required: {
        type: Boolean,

        default: false,
      },

      options: {
        type: [optionSchema],

        validate: [
          (val: IPollOption[]) =>
            val.length >= 2,

          "At least 2 options required",
        ],
      },
    },

    {
      _id: true,
    }
  );

const pollSchema = new Schema<IPoll>(
  {
    creator: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    title: {
      type: String,

      required: true,

      trim: true,
    },

    description: {
      type: String,

      trim: true,
    },

    slug: {
      type: String,

      required: true,

      unique: true,
    },

    responseMode: {
      type: String,

      enum: [
        "anonymous",
        "authenticated",
        "both",
      ],

      default: "both",
    },

    expiresAt: {
      type: Date,

      required: true,
    },

    isPublished: {
      type: Boolean,

      default: false,
    },

    questions: {
      type: [questionSchema],

      validate: [
        (val: IPollQuestion[]) =>
          val.length > 0,

        "At least one question required",
      ],
    },
  },

  {
    timestamps: true,
  }
);

export const PollModel = model<IPoll>(
  "Poll",
  pollSchema
);