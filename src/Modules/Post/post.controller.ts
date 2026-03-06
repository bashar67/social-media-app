import { Router } from "express";
import { authentication } from "../../Middlewares/authentication.middleware";
import { TokenTypeEnum } from "../../Utils/Security/token";
import { RoleEnum } from "../../DB/models/user.model";
import { validation } from "../../Middlewares/validation.middleware";
import { createPostSchema, reactPostSchema } from "./post.validation";
import postService from "./post.service";
import commentRouter from "../Comment/comment.controller";
const router: Router = Router();

router.use("/:postId/comment", commentRouter);

//create post
router.post(
  "/",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(createPostSchema),
  postService.createPost
);
router.patch(
  "/:postId/react",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(reactPostSchema),
  postService.reactOnPost
);
router.get(
  "/",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),

  postService.getAllPosts
);

export default router;
