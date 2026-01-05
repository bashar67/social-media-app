"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const token_1 = require("../../Utils/Security/token");
const user_model_1 = require("../../DB/models/user.model");
const user_repository_1 = require("../../DB/repository/user.repository");
const s3_config_1 = require("../../Utils/multer/s3.config");
class UserService {
    _userModel = new user_repository_1.UserRepository(user_model_1.UserModel);
    constructor() { }
    getProfile = async (req, res) => {
        return res.status(200).json({
            message: "User profile fetched successfully",
            data: {
                user: req.user,
                decoded: req.decoded,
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
        const key = await (0, s3_config_1.uploadLargeFile)({
            path: `users/${req.decoded?._id}`,
            file: req.file,
        });
        await this._userModel.updateOne({
            filter: { _id: req.decoded?._id },
            update: {
                profileImage: key,
            },
        });
        return res.status(200).json({
            message: "User Image uploaded successfully",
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
}
exports.default = new UserService();
