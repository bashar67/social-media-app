import { Router } from "express";
import { authentication } from "../../Middlewares/authentication.middleware";
import { RoleEnum } from "../../DB/models/user.model";
import { TokenTypeEnum } from "../../Utils/Security/token";
import ChatService from "./chat.service";
import { validation } from "../../Middlewares/validation.middleware";
import * as validator from "./chat.validation";

const router: Router = Router({
  mergeParams: true,
});

router.get(
  "/",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(validator.getChatValidationSchema),
  ChatService.getChat
);
router.post(
  "/group",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(validator.createChatGroupSchema),
  ChatService.createChatGroup
);
router.get(
  "/group/:groupId",
  authentication(TokenTypeEnum.ACCESS, [RoleEnum.USER]),
  validation(validator.getGroupChatSchema),
  ChatService.getGroupChat
);

export default router;
