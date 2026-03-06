import z from "zod";
import { generalFields } from "../../Middlewares/validation.middleware";

export const getChatValidationSchema = {
  params: z.strictObject({
    userId: generalFields.id,
  }),
};
export const getGroupChatSchema = {
  params: z.strictObject({
    groupId: generalFields.id,
  }),
};
export const createChatGroupSchema = {
  body: z
    .strictObject({
      participants: z.array(generalFields.id).min(1),
      group: z.string().min(1),
    })
    .superRefine((data, ctx) => {
      if (
        data.participants?.length &&
        data.participants.length !== [...new Set(data.participants)].length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["participants"],
          message: "Duplicate participants are not allowed",
        });
      }
    }),
};
