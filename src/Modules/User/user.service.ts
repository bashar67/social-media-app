import { Request, Response } from "express";
import { LogoutDTO } from "./user.dto";
import { createRevokedToken, LogoutEnum } from "../../Utils/Security/token";
import { JwtPayload } from "jsonwebtoken";
import { UpdateQuery } from "mongoose";
import { IUser, UserModel } from "../../DB/models/user.model";
import { UserRepository } from "../../DB/repository/user.repository";
import { createPresignedUrl, uploadFiles } from "../../Utils/multer/s3.config";
import { Types } from "mongoose";
import { FriendRequestRepository } from "../../DB/repository/friendRequest.repository";
import { friendReqModel } from "../../DB/models/friendRequest.model";
import {
  BadRequestException,
  ConflictException,
} from "../../Utils/Response/error.response";
import { ChatRepository } from "../../DB/repository/chat.repository";
import { ChatModel } from "../../DB/models/chat.model";

class UserService {
  private _userModel = new UserRepository(UserModel);
  private _friendReqModel = new FriendRequestRepository(friendReqModel);
  private _chatModel = new ChatRepository(ChatModel);
  constructor() {}

  getProfile = async (req: Request, res: Response): Promise<Response> => {
    await req.user?.populate("friends");

    const groups = await this._chatModel.find({
      filter: {
        participants: {
          $in: [req.user?._id as Types.ObjectId],
        },
        group: {
          $exists: true,
        },
      },
    });
    return res.status(200).json({
      message: "User profile fetched successfully",
      data: {
        user: req.user,
        decoded: req.decoded,
        groups,
      },
    });
  };

  logout = async (req: Request, res: Response): Promise<Response> => {
    const { flag }: LogoutDTO = req.body;
    let statusCode: number = 200;
    const update: UpdateQuery<IUser> = {};
    switch (flag) {
      case LogoutEnum.ONLY:
        await createRevokedToken(req.decoded as JwtPayload);
        statusCode = 201;
        break;
      case LogoutEnum.ALL:
        update.changeCredentialsTime = new Date();
        break;
      default:
        break;
    }

    await this._userModel.updateOne({
      filter: { _id: req.decoded?._id },
      update,
    });

    return res.status(statusCode).json({
      message: "User logout successfully",
    });
  };

  profileImage = async (req: Request, res: Response): Promise<Response> => {
    //! upload to cloudinary or s3

    //^ upload normal files (max 5MB)
    // const key = await uploadFile({
    //   path: `users/${req.decoded?._id}`,
    //   file: req.file as Express.Multer.File,
    // });

    //^ upload large files using multipart upload
    // const key = await uploadLargeFile({
    //   path: `users/${req.decoded?._id}`,
    //   file: req.file as Express.Multer.File,
    // });

    //^ presigned upload

    const {
      ContentType,
      Originalname,
    }: { ContentType: string; Originalname: string } = req.body;

    const { url, Key } = await createPresignedUrl({
      ContentType,
      Originalname,
      path: `users/${req.decoded?._id}`,
    });

    await this._userModel.updateOne({
      filter: { _id: req.decoded?._id },
      update: {
        profileImage: Key,
      },
    });

    return res.status(200).json({
      message: "User Image uploaded successfully",
      url,
    });
  };

  coverImage = async (req: Request, res: Response): Promise<Response> => {
    const urls = await uploadFiles({
      files: req.files as Express.Multer.File[],
      path: `users/${req.decoded?._id}/cover`,
    });

    await this._userModel.updateOne({
      filter: { _id: req.decoded?._id },
      update: {
        coverImages: [urls],
      },
    });

    return res.status(200).json({
      message: "User Image uploaded successfully",
    });
  };

  sendFriendRequest = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const { userId } = req.params as unknown as { userId: Types.ObjectId };
    const checkFriendReqExist = await this._friendReqModel.findOne({
      filter: {
        createdBy: { $in: [req.user._id, userId] },
        sendTo: { $in: [req.user._id, userId] },
      },
    });
    if (!checkFriendReqExist)
      throw new ConflictException("Friend does not request exist");

    const user = await this._userModel.findOne({
      filter: { _id: userId },
    });
    if (!user) throw new ConflictException("User not found");

    const [friend] =
      (await this._friendReqModel.create({
        data: [
          {
            createdBy: req.user?._id as Types.ObjectId,
            sendTo: userId,
          },
        ],
      })) || [];

    if (!friend) throw new BadRequestException("Friend request failed");

    return res.status(200).json({
      message: "friend req sent successfully",
      data: { friend },
    });
  };
  acceptFriendRequest = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const { requestId } = req.params as unknown as {
      requestId: Types.ObjectId;
    };
    const checkFriendReqExist = await this._friendReqModel.findOneAndUpdate({
      filter: {
        _id: requestId,
      },
      update: {
        acceptedAt: new Date(),
      },
    });
    if (!checkFriendReqExist)
      throw new ConflictException("Friend request exist");

    await Promise.all([
      //! update sender document
      await this._userModel.updateOne({
        filter: { _id: checkFriendReqExist.createdBy },
        update: {
          $addToSet: {
            friends: checkFriendReqExist.sendTo,
          },
        },
      }),

      //! update receiver document
      await this._userModel.updateOne({
        filter: { _id: checkFriendReqExist.sendTo },
        update: {
          $addToSet: {
            friends: checkFriendReqExist.createdBy,
          },
        },
      }),
    ]);

    return res.status(200).json({
      message: "friend req accepted successfully",
    });
  };
}
export default new UserService();
