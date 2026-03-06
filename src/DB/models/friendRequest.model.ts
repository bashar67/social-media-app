import { HydratedDocument, model, models, Schema, Types } from "mongoose";

export interface IFriendRequest {
  createdBy: Types.ObjectId;
  sendTo: Types.ObjectId;
  createdAt: Date;
  updatedAt?: Date;
  acceptedAt?: Date;
}

export const friendReqSchema = new Schema<IFriendRequest>(
  {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sendTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    acceptedAt: Date,
    createdAt: Date,
    updatedAt: Date,
  },
  { timestamps: true }
);

export const friendReqModel =
  models.Friends || model("Friends", friendReqSchema);

export type HFriendRequestDocument = HydratedDocument<IFriendRequest>;
