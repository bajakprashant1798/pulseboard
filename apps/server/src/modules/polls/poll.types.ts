import { Types } from "mongoose";

export interface IPollOption {
  _id?: Types.ObjectId;

  text: string;
}

export interface IPollQuestion {
   _id?: Types.ObjectId;
  question: string;

  required: boolean;

  options: IPollOption[];
}

export interface IPoll {
  creator: Types.ObjectId;

  title: string;

  description?: string;

  slug: string;

  responseMode:
    | "anonymous"
    | "authenticated"
    | "both";

  expiresAt: Date;

  isPublished: boolean;

  questions: IPollQuestion[];

  createdAt: Date;

  updatedAt: Date;
}