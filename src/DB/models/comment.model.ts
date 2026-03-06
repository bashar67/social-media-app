import { model, models, Schema, Types } from "mongoose";
import { HydratedDocument } from "mongoose";

export interface IComment {
  content?: string;
  attachments?: string[];
  reactions?: Types.ObjectId[];
  tags?: Types.ObjectId[];
  createdBy: Types.ObjectId;
  postId: Types.ObjectId;
  commentId?: Types.ObjectId;

  freezedBy?: Types.ObjectId;
  freezedAt?: Date;
  restoredBy?: Types.ObjectId;
  restoredAt?: Date;

  createdAt: Date;
  updatedAt?: Date;
}

export type HCommentDocument = HydratedDocument<IComment>;

const commentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      minlength: 2,
      maxlength: 50000,
      required: function (this: HCommentDocument): boolean {
        return !this.attachments || this.attachments.length === 0;
      },
    },

    attachments: [String],

    reactions: [{ type: Schema.Types.ObjectId, ref: "User" }],
    tags: [{ type: Schema.Types.ObjectId, ref: "User" }],

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },

    commentId: {
      type: Schema.Types.ObjectId,
      ref: "User",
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

export const CommentModel =
  models.Comment || model<IComment>("Comment", commentSchema);
