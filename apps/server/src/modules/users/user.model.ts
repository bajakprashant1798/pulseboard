import { Schema, model } from "mongoose";

export interface IUser {
  name: string;

  email: string;

  password: string;

  refreshToken?: string;

  createdAt: Date;

  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    refreshToken: {
      type: String,
    },
  },

  {
    timestamps: true,
  }
);

export const UserModel = model<IUser>(
  "User",
  userSchema
);