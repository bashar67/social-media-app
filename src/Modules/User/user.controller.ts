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

const router: Router = Router();

router.get(
  "/get-profile",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  userService.getProfile
);

router.post(
  "/logout",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  userService.logout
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
