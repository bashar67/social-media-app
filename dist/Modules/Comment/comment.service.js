"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const error_response_1 = require("../../Utils/Response/error.response");
const user_model_1 = require("../../DB/models/user.model");
const user_repository_1 = require("../../DB/repository/user.repository");
const post_model_1 = require("../../DB/models/post.model");
const post_repository_1 = require("../../DB/repository/post.repository");
const comment_model_1 = require("../../DB/models/comment.model");
const comment_repository_1 = require("../../DB/repository/comment.repository ");
const s3_config_1 = require("../../Utils/multer/s3.config");
class CommentService {
    _userModel = new user_repository_1.UserRepository(user_model_1.UserModel);
    _postModel = new post_repository_1.PostRepository(post_model_1.PostModel);
    _commentModel = new comment_repository_1.CommentRepository(comment_model_1.CommentModel);
    constructor() { }
    createComment = async (req, res) => {
        const { postId } = req.params;
        const post = await this._postModel.findOne({
            filter: {
                _id: postId,
                allowComments: post_model_1.AllowCommentsEnum.ALLOW,
                availability: post_model_1.AvailabilityEnum.PUBLIC,
            },
        });
        if (!post)
            throw new error_response_1.NotFoundException("fail to match results");
        if (req.body.tags?.length &&
            (await this._userModel.find({ filter: { _id: req.body.tags } }))
                .length !== req.body.tags.length) {
            throw new error_response_1.NotFoundException("One or more tags not found");
        }
        let attachments = [];
        if (req.files?.length) {
            attachments = await (0, s3_config_1.uploadFiles)({
                files: req.files,
                path: `users/${post.createdBy}/posts/${post.assetsPostFolderId}`,
            });
        }
        const [comment] = (await this._commentModel.create({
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
                await (0, s3_config_1.deleteFiles)({ urls: attachments });
            }
            throw new error_response_1.BadRequestException("fail to create comment");
        }
        return res.status(201).json({ message: "comment created successfully" });
    };
}
exports.default = new CommentService();
