//^ content > attachments > comments(replay) > reactions > createdBy > allow comments
//& availability > tags(only friends)>posts > freeze... post > restore post

import { model, models, Schema, Types } from "mongoose";
import { HydratedDocument } from "mongoose";

export interface Imessage {
  content: string;
  createdBy: Types.ObjectId;

  createdAt?: Date;
  updatedAt: Date;
}

export interface IChat {
  participants: Types.ObjectId[];
  message: Imessage[];
  group?: string;
  group_image?: string;
  roomId?: string;
  createdBy: Types.ObjectId;

  createdAt?: Date;
  updatedAt: Date;
}

export type HChatDocument = HydratedDocument<IChat>;
export type HMessageDocument = HydratedDocument<Imessage>;

const messageSchema = new Schema<Imessage>(
  {
    content: {
      type: String,
      minlength: 2,
      maxlength: 50000,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);
const chatSchema = new Schema<IChat>(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "User",
      },
    ],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: [messageSchema],
    group: String,
    group_image: String,
    roomId: {
      type: String,
      required: function () {
        this.roomId;
      },
    },
  },
  {
    timestamps: true,
  }
);

export const ChatModel = models.Chat || model<IChat>("Chat", chatSchema);
