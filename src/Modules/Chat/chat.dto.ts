import z from "zod";
import { AuthSocket } from "../gateway/gateway.dto";
import {
  createChatGroupSchema,
  getChatValidationSchema,
  getGroupChatSchema,
} from "./chat.validation";
import { Server } from "socket.io";

export interface ISayHiDTO {
  message: string;
  socket: AuthSocket;
  callback: any;
  io: Server;
}
export interface ISendMessageDTO {
  content: string;
  socket: AuthSocket;
  sendTo: string;
  io: Server;
}
export interface ISendGroupMessageDTO {
  content: string;
  socket: AuthSocket;
  groupId: string;
  io: Server;
}
export interface IJoinRoomDTO {
  roomId: string;
  socket: AuthSocket;
  io: Server;
}

export type IGetChatDTO = z.infer<typeof getChatValidationSchema.params>;
export type IGetGroupChatDTO = z.infer<typeof getGroupChatSchema.params>;
export type ICreateChatGroupDTO = z.infer<typeof createChatGroupSchema.body>;
