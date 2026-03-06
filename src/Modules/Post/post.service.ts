import { Request, Response } from "express";
import { UserRepository } from "../../DB/repository/user.repository";
import { UserModel } from "../../DB/models/user.model";
import { PostRepository } from "../../DB/repository/post.repository";
import {
  AvailabilityEnum,
  HPostDocument,
  PostModel,
  ReactionsEnum,
} from "../../DB/models/post.model";
import {
  BadRequestException,
  NotFoundException,
} from "../../Utils/Response/error.response";
import { uploadFiles } from "../../Utils/multer/s3.config";
import { v4 as uuid } from "uuid";
import { UpdateQuery } from "mongoose";
import { Types } from "mongoose";

class PostService {
  private _userModel = new UserRepository(UserModel);
  private _postModel = new PostRepository(PostModel);
  constructor() {}

  createPost = async (req: Request, res: Response) => {
    //!body.tags(_id)
    if (
      req.body.tags?.length &&
      (await this._userModel.find({ filter: { _id: req.body.tags } }))
        .length !== req.body.tags.length
    ) {
      throw new NotFoundException("One or more tags not found");
    }
    //! attachments
    let attachments: string[] = [];
    let assetFolder = undefined;
    if (req.files?.length) {
      let assetsPostFolderId = uuid();
      attachments = await uploadFiles({
        files: req.files as Express.Multer.File[],
        path: `users/${req.user?._id}/posts/${assetsPostFolderId}`,
      });
      assetFolder = assetsPostFolderId;
    }

    //^ create post
    const [post] =
      (await this._postModel.create({
        data: [
          {
            ...req.body,
            attachments,
            assetsPostFolderId: assetFolder,
            createdBy: req.user?._id,
          },
        ],
      })) || [];

    if (!post) throw new BadRequestException("Failed to create post");

    res.status(201).json({ message: "Post created successfully", post });
  };

  reactOnPost = async (req: Request, res: Response) => {
    const { postId } = req.params as unknown as { postId: string };
    const { action } = req.query as unknown as { action: string };

    const userId = new Types.ObjectId(req.user!._id);
    let update: UpdateQuery<HPostDocument> = {
      $addToSet: { reactions: userId },
    };

    if (action === ReactionsEnum.UNLIKE) {
      update = { $pull: { reactions: userId } };
    }

    console.log(req.user?._id + " is trying to " + action + " post " + postId);

    const post = await this._postModel.findOneAndUpdate({
      filter: { _id: postId },
      update,
      options: { new: true },
    });

    if (!post) throw new NotFoundException("Post not found or not available");

    res.status(200).json({ message: "Reaction updated successfully", post });
  };

  getAllPosts = async (req: Request, res: Response) => {
    const { page, size } = req.query as unknown as {
      page: number;
      size: number;
    };

    const posts = await this._postModel.paginate({
      filter: { availability: AvailabilityEnum.PUBLIC },
      page,
      size,
    });
    return res
      .status(200)
      .json({ message: "Posts retrieved successfully", posts });
  };
}
export default new PostService();
