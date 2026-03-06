"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = require("../../DB/repository/user.repository");
const user_model_1 = require("../../DB/models/user.model");
const post_repository_1 = require("../../DB/repository/post.repository");
const post_model_1 = require("../../DB/models/post.model");
const error_response_1 = require("../../Utils/Response/error.response");
const s3_config_1 = require("../../Utils/multer/s3.config");
const uuid_1 = require("uuid");
const mongoose_1 = require("mongoose");
class PostService {
    _userModel = new user_repository_1.UserRepository(user_model_1.UserModel);
    _postModel = new post_repository_1.PostRepository(post_model_1.PostModel);
    constructor() { }
    createPost = async (req, res) => {
        if (req.body.tags?.length &&
            (await this._userModel.find({ filter: { _id: req.body.tags } }))
                .length !== req.body.tags.length) {
            throw new error_response_1.NotFoundException("One or more tags not found");
        }
        let attachments = [];
        let assetFolder = undefined;
        if (req.files?.length) {
            let assetsPostFolderId = (0, uuid_1.v4)();
            attachments = await (0, s3_config_1.uploadFiles)({
                files: req.files,
                path: `users/${req.user?._id}/posts/${assetsPostFolderId}`,
            });
            assetFolder = assetsPostFolderId;
        }
        const [post] = (await this._postModel.create({
            data: [
                {
                    ...req.body,
                    attachments,
                    assetsPostFolderId: assetFolder,
                    createdBy: req.user?._id,
                },
            ],
        })) || [];
        if (!post)
            throw new error_response_1.BadRequestException("Failed to create post");
        res.status(201).json({ message: "Post created successfully", post });
    };
    reactOnPost = async (req, res) => {
        const { postId } = req.params;
        const { action } = req.query;
        const userId = new mongoose_1.Types.ObjectId(req.user._id);
        let update = {
            $addToSet: { reactions: userId },
        };
        if (action === post_model_1.ReactionsEnum.UNLIKE) {
            update = { $pull: { reactions: userId } };
        }
        console.log(req.user?._id + " is trying to " + action + " post " + postId);
        const post = await this._postModel.findOneAndUpdate({
            filter: { _id: postId },
            update,
            options: { new: true },
        });
        if (!post)
            throw new error_response_1.NotFoundException("Post not found or not available");
        res.status(200).json({ message: "Reaction updated successfully", post });
    };
    getAllPosts = async (req, res) => {
        const { page, size } = req.query;
        const posts = await this._postModel.paginate({
            filter: { availability: post_model_1.AvailabilityEnum.PUBLIC },
            page,
            size,
        });
        return res
            .status(200)
            .json({ message: "Posts retrieved successfully", posts });
    };
}
exports.default = new PostService();
