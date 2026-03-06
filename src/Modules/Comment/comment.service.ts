import { Request, Response } from "express";

import {
  BadRequestException,
  NotFoundException,
} from "../../Utils/Response/error.response";
import { UserModel } from "../../DB/models/user.model";
import { UserRepository } from "../../DB/repository/user.repository";
import {
  AllowCommentsEnum,
  AvailabilityEnum,
  PostModel,
} from "../../DB/models/post.model";
import { PostRepository } from "../../DB/repository/post.repository";
import { CommentModel } from "../../DB/models/comment.model";
import { CommentRepository } from "../../DB/repository/comment.repository ";
import { deleteFiles, uploadFiles } from "../../Utils/multer/s3.config";

class CommentService {
  private _userModel = new UserRepository(UserModel);
  private _postModel = new PostRepository(PostModel);
  private _commentModel = new CommentRepository(CommentModel);

  constructor() {}

  createComment = async (req: Request, res: Response) => {
    const { postId } = req.params as unknown as { postId: string };
    const post = await this._postModel.findOne({
      filter: {
        _id: postId,
        allowComments: AllowCommentsEnum.ALLOW,
        availability: AvailabilityEnum.PUBLIC,
      },
    });
    if (!post) throw new NotFoundException("fail to match results");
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
    if (req.files?.length) {
      attachments = await uploadFiles({
        files: req.files as Express.Multer.File[],
        path: `users/${post.createdBy}/posts/${post.assetsPostFolderId}`,
      });
    }

    const [comment] =
      (await this._commentModel.create({
        data: [
          {
            ...req.body,
            attachments,
            postId,
            createdBy: req.user?._id,
          },
        ],
      })) || [];

    if (!comment) {
      if (attachments.length) {
        await deleteFiles({ urls: attachments });
      }
      throw new BadRequestException("fail to create comment");
    }
    return res.status(201).json({ message: "comment created successfully" });
  };
}

export default new CommentService();
// will export as a new instance
