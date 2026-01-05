import { Request, Response } from "express";
import { LogoutDTO } from "./user.dto";
import { createRevokedToken, LogoutEnum } from "../../Utils/Security/token";
import { JwtPayload } from "jsonwebtoken";
import { UpdateQuery } from "mongoose";
import { IUser, UserModel } from "../../DB/models/user.model";
import { UserRepository } from "../../DB/repository/user.repository";
import {
  createPresignedUrl,
  uploadFile,
  uploadFiles,
  uploadLargeFile,
} from "../../Utils/multer/s3.config";

class UserService {
  private _userModel = new UserRepository(UserModel);
  constructor() {}

  getProfile = async (req: Request, res: Response): Promise<Response> => {
    return res.status(200).json({
      message: "User profile fetched successfully",
      data: {
        user: req.user,
        decoded: req.decoded,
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
}
export default new UserService();
