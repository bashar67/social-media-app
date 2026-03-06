import { Router } from "express";

import { validation } from "../../Middlewares/validation.middleware";
import { authentication } from "../../Middlewares/authentication.middleware";
import { TokenTypeEnum } from "../../Utils/Security/token";
import { RoleEnum } from "../../DB/models/user.model";
import commentService from "./comment.service";
import { createCommentSchema } from "./comment.validation";
import {
  cloudFileUpload,
  filleValidation,
} from "../../Utils/multer/cloud.multer";

const router: Router = Router({
  mergeParams: true,
});

//api / vi/postId/comment
router.post(
  "/",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  cloudFileUpload({ validation: filleValidation.images }).array(
    "attachments",
    3
  ),
  validation(createCommentSchema),
  commentService.createComment
);

export default router;
