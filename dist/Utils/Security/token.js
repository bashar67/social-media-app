"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRevokedToken = exports.decodedToken = exports.createLoginCredentials = exports.getSignature = exports.getSignatureLevel = exports.compareToken = exports.generateToken = exports.LogoutEnum = exports.TokenTypeEnum = exports.SignatureLevelEnum = void 0;
const jsonwebtoken_1 = require("jsonwebtoken");
const user_model_1 = require("../../DB/models/user.model");
const uuid_1 = require("uuid");
const error_response_1 = require("../Response/error.response");
const user_repository_1 = require("../../DB/repository/user.repository");
const token_repository_1 = require("../../DB/repository/token.repository");
const token_model_1 = require("../../DB/models/token.model ");
var SignatureLevelEnum;
(function (SignatureLevelEnum) {
    SignatureLevelEnum["USER"] = "USER";
    SignatureLevelEnum["ADMIN"] = "ADMIN";
})(SignatureLevelEnum || (exports.SignatureLevelEnum = SignatureLevelEnum = {}));
var TokenTypeEnum;
(function (TokenTypeEnum) {
    TokenTypeEnum["ACCESS"] = "ACCESS";
    TokenTypeEnum["REFRESH"] = "REFRESH";
})(TokenTypeEnum || (exports.TokenTypeEnum = TokenTypeEnum = {}));
var LogoutEnum;
(function (LogoutEnum) {
    LogoutEnum["ONLY"] = "ONLY";
    LogoutEnum["ALL"] = "ALL";
})(LogoutEnum || (exports.LogoutEnum = LogoutEnum = {}));
const generateToken = async ({ payload, secret, options, }) => {
    return await (0, jsonwebtoken_1.sign)(payload, secret, options);
};
exports.generateToken = generateToken;
const compareToken = async ({ token, secret, }) => {
    return (await (0, jsonwebtoken_1.verify)(token, secret));
};
exports.compareToken = compareToken;
const getSignatureLevel = async (role = user_model_1.RoleEnum.USER) => {
    let signatureLevel = SignatureLevelEnum.USER;
    switch (role) {
        case user_model_1.RoleEnum.ADMIN:
            signatureLevel = SignatureLevelEnum.ADMIN;
            break;
        case user_model_1.RoleEnum.USER:
            signatureLevel = SignatureLevelEnum.USER;
            break;
        default:
            break;
    }
    return signatureLevel;
};
exports.getSignatureLevel = getSignatureLevel;
const getSignature = async (signatureLevel = SignatureLevelEnum.USER) => {
    let signature = {
        access_token: "",
        refresh_token: "",
    };
    switch (signatureLevel) {
        case SignatureLevelEnum.ADMIN:
            signature.access_token = process.env.ACCESS_ADMIN_TOKEN_SECRET;
            signature.refresh_token = process.env
                .REFRESH_ADMIN_TOKEN_SECRET;
            break;
        case SignatureLevelEnum.USER:
            signature.access_token = process.env.ACCESS_USER_TOKEN_SECRET;
            signature.refresh_token = process.env.REFRESH_USER_TOKEN_SECRET;
            break;
        default:
            break;
    }
    return signature;
};
exports.getSignature = getSignature;
const createLoginCredentials = async (user) => {
    const signatureLevel = await (0, exports.getSignatureLevel)(user.role);
    const signature = await (0, exports.getSignature)(signatureLevel);
    const jwtid = (0, uuid_1.v4)();
    const access_token = await (0, exports.generateToken)({
        payload: { _id: user._id },
        secret: signature.access_token,
        options: {
            expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRATION_MS),
            jwtid,
        },
    });
    const refresh_token = await (0, exports.generateToken)({
        payload: { _id: user._id },
        secret: signature.refresh_token,
        options: {
            expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRATION_MS),
            jwtid,
        },
    });
    return { access_token, refresh_token };
};
exports.createLoginCredentials = createLoginCredentials;
const decodedToken = async ({ authorization, tokenType = TokenTypeEnum.ACCESS, }) => {
    const userModel = new user_repository_1.UserRepository(user_model_1.UserModel);
    const tokenModel = new token_repository_1.TokenRepository(token_model_1.TokenModel);
    const [bearer, token] = authorization.split(" ");
    if (!bearer || !token)
        throw new error_response_1.UnAuthorizedException("Invalid authorization format");
    const signature = await (0, exports.getSignature)(bearer);
    const decoded = await (0, exports.compareToken)({
        token,
        secret: tokenType === TokenTypeEnum.ACCESS
            ? signature.access_token
            : signature.refresh_token,
    });
    if (!decoded?._id || !decoded?.iat)
        throw new error_response_1.UnAuthorizedException("Invalid token");
    if (await tokenModel.findOne({ filter: { jti: decoded.jti } }))
        throw new error_response_1.NotFoundException("Token has been revoked");
    const user = await userModel.findOne({
        filter: { _id: decoded._id },
    });
    if (!user)
        throw new error_response_1.NotFoundException("User not found");
    if ((user.changeCredentialsTime?.getTime() || 0) > decoded.iat * 1000) {
        throw new error_response_1.UnAuthorizedException("Token is no longer valid");
    }
    return { user, decoded };
};
exports.decodedToken = decodedToken;
const createRevokedToken = async (decoded) => {
    const tokenModel = new token_repository_1.TokenRepository(token_model_1.TokenModel);
    const [results] = (await tokenModel.create({
        data: [
            {
                jti: decoded.jti,
                expiresIn: decoded.exp,
                userId: decoded._id,
            },
        ],
    })) || [];
    if (!results)
        throw new error_response_1.BadRequestException("Failed to revoke token");
    return results;
};
exports.createRevokedToken = createRevokedToken;
