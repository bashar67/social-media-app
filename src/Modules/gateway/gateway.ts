import { Server as httpServer } from "node:http";
import { Server } from "socket.io";
import { AuthSocket } from "./gateway.dto";
import { decodedToken, TokenTypeEnum } from "../../Utils/Security/token";
import { ChatGateway } from "../Chat/chat.gateway";

let io: Server | null = null;
export const initializeSocketServer = (httpServer: httpServer) => {
  //* http://localhost:3000/
  //create socket.io server
  io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const connectedSockets = new Map<string, string[]>();

  io.use(async (socket: AuthSocket, next) => {
    try {
      const { user, decoded } = await decodedToken({
        authorization: socket.handshake.auth.authorization,
        tokenType: TokenTypeEnum.ACCESS,
      });

      const userTabs = connectedSockets.get(user._id.toString()) || [];
      userTabs.push(socket.id);
      connectedSockets.set(user._id.toString(), userTabs);
      socket.credentials = { user, decoded };
      next();
    } catch (error: any) {
      next(error);
    }
  });

  const chatGateway = new ChatGateway();
  io.on("connection", (socket: AuthSocket) => {
    console.log(connectedSockets);
    console.log(socket.credentials?.user._id?.toString() as string);
    chatGateway.register(socket, getIO());
    socket.on("disconnect", () => {
      const userId = socket.credentials?.user._id?.toString() as string;
      let remainingTabs =
        connectedSockets.get(userId)?.filter((tab) => {
          return tab !== socket.id;
        }) || [];
      if (remainingTabs.length) {
        connectedSockets.set(userId, remainingTabs);
      } else {
        connectedSockets.delete(userId);
      }

      console.log(`logged from , ${connectedSockets.get(userId)}`);
      console.log(connectedSockets);
    });
  });
};

export const getIO = (): Server => {
  if (!io) throw new Error("Socket server not initialized");
  return io;
};
