"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const token_1 = require("../../Utils/Security/token");
const user_model_1 = require("../../DB/models/user.model");
const user_repository_1 = require("../../DB/repository/user.repository");
const s3_config_1 = require("../../Utils/multer/s3.config");
const friendRequest_repository_1 = require("../../DB/repository/friendRequest.repository");
const friendRequest_model_1 = require("../../DB/models/friendRequest.model");
const error_response_1 = require("../../Utils/Response/error.response");
const chat_repository_1 = require("../../DB/repository/chat.repository");
const chat_model_1 = require("../../DB/models/chat.model");
class UserService {
    _userModel = new user_repository_1.UserRepository(user_model_1.UserModel);
    _friendReqModel = new friendRequest_repository_1.FriendRequestRepository(friendRequest_model_1.friendReqModel);
    _chatModel = new chat_repository_1.ChatRepository(chat_model_1.ChatModel);
    constructor() { }
    getProfile = async (req, res) => {
        await req.user?.populate("friends");
        const groups = await this._chatModel.find({
            filter: {
                participants: {
                    $in: [req.user?._id],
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
    logout = async (req, res) => {
        const { flag } = req.body;
        let statusCode = 200;
        const update = {};
        switch (flag) {
            case token_1.LogoutEnum.ONLY:
                await (0, token_1.createRevokedToken)(req.decoded);
                statusCode = 201;
                break;
            case token_1.LogoutEnum.ALL:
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
    profileImage = async (req, res) => {
        const { ContentType, Originalname, } = req.body;
        const { url, Key } = await (0, s3_config_1.createPresignedUrl)({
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
    coverImage = async (req, res) => {
        const urls = await (0, s3_config_1.uploadFiles)({
            files: req.files,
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
    sendFriendRequest = async (req, res) => {
        const { userId } = req.params;
        const checkFriendReqExist = await this._friendReqModel.findOne({
            filter: {
                createdBy: { $in: [req.user._id, userId] },
                sendTo: { $in: [req.user._id, userId] },
            },
        });
        if (!checkFriendReqExist)
            throw new error_response_1.ConflictException("Friend does not request exist");
        const user = await this._userModel.findOne({
            filter: { _id: userId },
        });
        if (!user)
            throw new error_response_1.ConflictException("User not found");
        const [friend] = (await this._friendReqModel.create({
            data: [
                {
                    createdBy: req.user?._id,
                    sendTo: userId,
                },
            ],
        })) || [];
        if (!friend)
            throw new error_response_1.BadRequestException("Friend request failed");
        return res.status(200).json({
            message: "friend req sent successfully",
            data: { friend },
        });
    };
    acceptFriendRequest = async (req, res) => {
        const { requestId } = req.params;
        const checkFriendReqExist = await this._friendReqModel.findOneAndUpdate({
            filter: {
                _id: requestId,
            },
            update: {
                acceptedAt: new Date(),
            },
        });
        if (!checkFriendReqExist)
            throw new error_response_1.ConflictException("Friend request exist");
        await Promise.all([
            await this._userModel.updateOne({
                filter: { _id: checkFriendReqExist.createdBy },
                update: {
                    $addToSet: {
                        friends: checkFriendReqExist.sendTo,
                    },
                },
            }),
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
exports.default = new UserService();
