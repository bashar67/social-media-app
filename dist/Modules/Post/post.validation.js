"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactPostSchema = exports.createPostSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const validation_middleware_1 = require("../../Middlewares/validation.middleware");
const cloud_multer_1 = require("../../Utils/multer/cloud.multer");
const post_model_1 = require("../../DB/models/post.model");
exports.createPostSchema = {
    body: zod_1.default
        .strictObject({
        content: zod_1.default.string().min(1).max(50000).optional(),
        attachments: zod_1.default
            .array(validation_middleware_1.generalFields.file(cloud_multer_1.filleValidation.images))
            .max(10)
            .optional(),
        allowComments: zod_1.default.enum(post_model_1.AllowCommentsEnum).default(post_model_1.AllowCommentsEnum.ALLOW),
        availability: zod_1.default.enum(post_model_1.AvailabilityEnum).default(post_model_1.AvailabilityEnum.PUBLIC),
        reactions: zod_1.default.array(validation_middleware_1.generalFields.id).optional(),
        tags: zod_1.default.array(validation_middleware_1.generalFields.id).max(15).optional(),
    })
        .superRefine((data, ctx) => {
        if (!data.content && !data.attachments?.length) {
            ctx.addIssue({
                code: "custom",
                message: "Either content or attachments must be provided",
                path: ["content"],
            });
        }
        if (data.tags?.length &&
            data.tags.length !== [...new Set(data.tags)].length) {
            ctx.addIssue({
                code: "custom",
                path: ["tags"],
                message: "Duplicate tags are not allowed",
            });
        }
    }),
};
exports.reactPostSchema = {
    param: zod_1.default.strictObject({
        postId: validation_middleware_1.generalFields.id,
    }),
    query: zod_1.default.strictObject({
        action: zod_1.default.enum(post_model_1.ReactionsEnum).default(post_model_1.ReactionsEnum.LIKE),
    }),
};
