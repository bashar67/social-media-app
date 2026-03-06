import { Server } from "socket.io";
import { AuthSocket } from "../gateway/gateway.dto";
import { ChatService } from "./chat.service";
export class ChatEvents {
  private _chatService = new ChatService();
  constructor() {}

  sayHi = (socket: AuthSocket, io: Server) => {
    return socket.on("sayHi", (message, callback) => {
      this._chatService.sayHi({ message, socket, callback, io });
    });
  };

  sendMessage = (socket: AuthSocket, io: Server) => {
    return socket.on(
      "sendMessage",
      (data: { content: string; sendTo: string }) => {
        this._chatService.sendMessage({ ...data, socket, io });
      }
    );
  };

  joinRoom = (socket: AuthSocket, io: Server) => {
    return socket.on("join_room", (data: { roomId: string }) => {
      this._chatService.joinRoom({ ...data, socket, io });
    });
  };
  sendGroupMessage = (socket: AuthSocket, io: Server) => {
    return socket.on(
      "sendGroupMessage",
      (data: { content: string; groupId: string }) => {
        this._chatService.sendGroupMessage({ ...data, socket, io });
      }
    );
  };
}
