import { Router } from "express";
import userService from "./user.service";
import { authentication } from "../../Middlewares/authentication.middleware";
import { TokenTypeEnum } from "../../Utils/Security/token";
import { RoleEnum } from "../../DB/models/user.model";
import {
  cloudFileUpload,
  filleValidation,
  StorageEnum,
} from "../../Utils/multer/cloud.multer";
import * as userValidation from "./user.validation";
import { validation } from "../../Middlewares/validation.middleware";
import chatRouter from "../Chat/chat.controller";

const router: Router = Router();

router.use("/:userId/chat", chatRouter);

router.get(
  "/get-profile",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  userService.getProfile
);

router.post(
  "/logout",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(userValidation.logoutSchema),
  userService.logout
);
router.post(
  "/:userId/friend-request",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(userValidation.sendFriendReqSchema),
  userService.sendFriendRequest
);
router.patch(
  "/:requestId/accept",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(userValidation.acceptFriendReqSchema),
  userService.acceptFriendRequest
);

router.patch(
  "/profile-image",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  cloudFileUpload({
    validation: [...filleValidation.images],
    storageApproach: StorageEnum.MEMORY,
    maxFileSize: 5,
  }).single("profileImage"),
  userService.profileImage
);

router.patch(
  "/cover-images",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  cloudFileUpload({
    validation: [...filleValidation.images],
    storageApproach: StorageEnum.MEMORY,
    maxFileSize: 5,
  }).array("coverImage", 5),
  userService.coverImage
);
export default router;
