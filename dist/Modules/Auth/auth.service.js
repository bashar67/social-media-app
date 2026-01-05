"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const error_response_1 = require("../../Utils/Response/error.response");
const user_model_1 = require("../../DB/models/user.model");
const user_repository_1 = require("../../DB/repository/user.repository");
const hash_1 = require("../../Utils/Security/hash");
const generate_otp_1 = require("../../Utils/generate.otp");
const email_event_1 = require("../../Utils/Events/email.event");
const token_1 = require("../../Utils/Security/token");
class AuthenticationService {
    _userModel = new user_repository_1.UserRepository(user_model_1.UserModel);
    constructor() { }
    signup = async (req, res) => {
        const { username, email, password } = req.body;
        const checkUser = await this._userModel.findOne({
            filter: { email },
            select: "email",
        });
        if (checkUser)
            throw new error_response_1.ConflictException("Email already exists");
        const otp = (0, generate_otp_1.generateOtp)();
        const user = await this._userModel.createUser({
            data: [
                {
                    username,
                    email,
                    password: await (0, hash_1.generateHash)(password),
                    confirmEmailOTP: {
                        code: await (0, hash_1.generateHash)(otp),
                        createdAt: new Date(Date.now() + Number(process.env.OTP_EXPIRATION_MS)),
                    },
                },
            ],
            options: { validateBeforeSave: true },
        });
        email_event_1.emailEvent.emit("confirmEmail", {
            to: email,
            username,
            otp,
        });
        return res.status(201).json({ message: "user created successfully", user });
    };
    login = async (req, res) => {
        const { email, password } = req.body;
        const user = await this._userModel.findOne({
            filter: { email },
        });
        if (!user)
            throw new error_response_1.NotFoundException("user not found");
        if (!(await (0, hash_1.compareHash)(password, user.password))) {
            throw new error_response_1.BadRequestException("invalid credentials");
        }
        if (!user.confirmedAt) {
            throw new error_response_1.BadRequestException("please confirm your email to login");
        }
        const credentials = await (0, token_1.createLoginCredentials)(user);
        res.status(201).json({ message: "Logged in successfully", credentials });
    };
    confirmEmail = async (req, res) => {
        const { email, otp } = req.body;
        const user = await this._userModel.findOne({
            filter: {
                email,
                confirmEmailOTP: { $exists: true },
                confirmedAt: { $exists: false },
            },
        });
        if (!user)
            throw new error_response_1.NotFoundException("Invalid request or email already confirmed");
        if (!(0, hash_1.compareHash)(otp, user?.confirmEmailOTP?.code)) {
            throw new error_response_1.BadRequestException("Invalid OTP");
        }
        const createdAt = user?.confirmEmailOTP?.createdAt;
        if (!createdAt) {
            throw new error_response_1.BadRequestException("OTP Not found");
        }
        if (Date.now() - createdAt.getTime() >
            Number(process.env.OTP_EXPIRATION_MS)) {
            await this._userModel.updateOne({
                filter: { email },
                update: { $unset: { confirmEmailOTP: true } },
            });
            throw new error_response_1.BadRequestException("OTP has expired");
        }
        await this._userModel.updateOne({
            filter: { email },
            update: {
                confirmedAt: new Date(),
                $unset: { confirmEmailOTP: true },
            },
        });
        return res.status(201).json({ message: "User confirmed successfully" });
    };
    resendConfirmEmail = async (req, res) => {
        const { email } = req.body;
        const user = await this._userModel.findOne({
            filter: {
                email,
                confirmedAt: { $exists: false },
                confirmEmailOTP: { $exists: false },
            },
        });
        if (!user)
            throw new error_response_1.NotFoundException("user not found or email already confirmed");
        const otp = (0, generate_otp_1.generateOtp)();
        await this._userModel.updateOne({
            filter: { email },
            update: {
                confirmEmailOTP: {
                    code: await (0, hash_1.generateHash)(otp),
                    createdAt: new Date(Date.now() + Number(process.env.OTP_EXPIRATION_MS)),
                },
            },
        });
        email_event_1.emailEvent.emit("confirmEmail", {
            to: email,
            username: user.username,
            otp,
        });
        return res
            .status(200)
            .json({ message: "OTP resent successfully please check your inbox" });
    };
}
exports.default = new AuthenticationService();
