import z from "zod";
import { generalFields } from "../../Middlewares/validation.middleware";
import { filleValidation } from "../../Utils/multer/cloud.multer";

export const createCommentSchema = {
  params: z.strictObject({
    postId: generalFields.id,
  }),
  body: z
    .strictObject({
      content: z.string().min(2).max(50000).optional(),
      attachments: z
        .array(generalFields.file(filleValidation.images))
        .max(3)
        .optional(),
      tags: z.array(generalFields.id).max(10).optional(),
    })
    .superRefine((data, ctx) => {
      if (!data.content && !data.attachments?.length) {
        ctx.addIssue({
          code: "custom",
          message: "Content or attachments are required",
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
