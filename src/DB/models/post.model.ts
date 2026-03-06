//^ content > attachments > comments(replay) > reactions > createdBy > allow comments
//& availability > tags(only friends)>posts > freeze... post > restore post

import { model, models, Schema, Types } from "mongoose";
import { HydratedDocument } from "mongoose";

export enum AllowCommentsEnum {
  ALLOW = "ALLOW",
  FRIENDS = "FRIENDS",
  ONLY_ME = "ONLY_ME",
  DENY = "DENY",
}

export enum AvailabilityEnum {
  PUBLIC = "PUBLIC",
  FRIENDS = "FRIENDS",
  ONLY_ME = "ONLY_ME",
}

export enum ReactionsEnum {
  LIKE = "LIKE",
  UNLIKE = "UNLIKE",
}

export interface IPost {
  content?: string;
  attachments?: string[];
  assetsPostFolderId: string;
  comments?: string[];
  reactions?: Types.ObjectId[];
  tags?: Types.ObjectId[];
  createdBy: Types.ObjectId;
  allowComments: AllowCommentsEnum;
  availability: AvailabilityEnum;
  freezedBy: Types.ObjectId;
  freezedAt: Date;
  restoredBy: Types.ObjectId;
  restoredAt: Date;

  createdAt: Date;
  updatedAt: Date;
}

export type HPostDocument = HydratedDocument<IPost>;

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      minlength: 2,
      maxlength: 50000,
      required: function (this: HPostDocument): boolean {
        return !this.attachments || this.attachments.length === 0;
      },
    },
    assetsPostFolderId: String,
    attachments: [String],
    comments: [String],
    reactions: [{ type: Schema.Types.ObjectId, ref: "User" }],
    tags: [{ type: Schema.Types.ObjectId, ref: "User" }],
    allowComments: {
      type: String,
      enum: Object.values(AllowCommentsEnum),
      default: AllowCommentsEnum.ALLOW,
    },
    availability: {
      type: String,
      enum: Object.values(AvailabilityEnum),
      default: AvailabilityEnum.PUBLIC,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    freezedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    freezedAt: Date,

    restoredBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    restoredAt: Date,
  },
  {
    timestamps: true,
  }
);

export const PostModel = models.Post || model<IPost>("Post", postSchema);
