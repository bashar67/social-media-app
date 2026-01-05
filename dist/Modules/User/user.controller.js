"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_service_1 = __importDefault(require("./user.service"));
const authentication_middleware_1 = require("../../Middlewares/authentication.middleware");
const token_1 = require("../../Utils/Security/token");
const user_model_1 = require("../../DB/models/user.model");
const cloud_multer_1 = require("../../Utils/multer/cloud.multer");
const router = (0, express_1.Router)();
router.get("/get-profile", (0, authentication_middleware_1.authentication)(token_1.TokenTypeEnum.ACCESS, [user_model_1.RoleEnum.USER]), user_service_1.default.getProfile);
router.post("/logout", (0, authentication_middleware_1.authentication)(token_1.TokenTypeEnum.ACCESS, [user_model_1.RoleEnum.USER]), user_service_1.default.logout);
router.patch("/profile-image", (0, authentication_middleware_1.authentication)(token_1.TokenTypeEnum.ACCESS, [user_model_1.RoleEnum.USER]), (0, cloud_multer_1.cloudFileUpload)({
    validation: [...cloud_multer_1.filleValidation.images],
    storageApproach: cloud_multer_1.StorageEnum.MEMORY,
    maxFileSize: 5,
}).single("profileImage"), user_service_1.default.profileImage);
router.patch("/cover-images", (0, authentication_middleware_1.authentication)(token_1.TokenTypeEnum.ACCESS, [user_model_1.RoleEnum.USER]), (0, cloud_multer_1.cloudFileUpload)({
    validation: [...cloud_multer_1.filleValidation.images],
    storageApproach: cloud_multer_1.StorageEnum.MEMORY,
    maxFileSize: 5,
}).array("coverImage", 5), user_service_1.default.coverImage);
exports.default = router;
