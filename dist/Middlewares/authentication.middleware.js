"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authentication = void 0;
const token_1 = require("../Utils/Security/token");
const error_response_1 = require("../Utils/Response/error.response");
const authentication = (tokenType = token_1.TokenTypeEnum.ACCESS, accessRole = []) => {
    return async (req, res, next) => {
        if (!req.headers.authorization)
            throw new error_response_1.BadRequestException("Authorization header is missing");
        const { user, decoded } = await (0, token_1.decodedToken)({
            authorization: req.headers.authorization,
            tokenType,
        });
        if (!accessRole.includes(user.role))
            throw new error_response_1.ForbiddenException("Access denied");
        req.user = user;
        req.decoded = decoded;
        return next();
    };
};
exports.authentication = authentication;
