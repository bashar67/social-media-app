import z from "zod";
import { generalFields } from "../../Middlewares/validation.middleware";
import { filleValidation } from "../../Utils/multer/cloud.multer";
import {
  AllowCommentsEnum,
  AvailabilityEnum,
  ReactionsEnum,
} from "../../DB/models/post.model";

export const createPostSchema = {
  body: z
    .strictObject({
      content: z.string().min(1).max(50000).optional(),
      attachments: z
        .array(generalFields.file(filleValidation.images))
        .max(10)
        .optional(),
      allowComments: z.enum(AllowCommentsEnum).default(AllowCommentsEnum.ALLOW),
      availability: z.enum(AvailabilityEnum).default(AvailabilityEnum.PUBLIC),
      reactions: z.array(generalFields.id).optional(),
      tags: z.array(generalFields.id).max(15).optional(),
    })
    .superRefine((data, ctx) => {
      if (!data.content && !data.attachments?.length) {
        ctx.addIssue({
          code: "custom",
          message: "Either content or attachments must be provided",
          path: ["content"],
        });
      }
      if (
        data.tags?.length &&
        data.tags.length !== [...new Set(data.tags)].length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["tags"],
          message: "Duplicate tags are not allowed",
        });
      }
    }),
};

export const reactPostSchema = {
  param: z.strictObject({
    postId: generalFields.id,
  }),
  query: z.strictObject({
    action: z.enum(ReactionsEnum).default(ReactionsEnum.LIKE),
  }),
};
