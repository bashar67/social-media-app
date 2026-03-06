import { Request, Response } from "express";
import {
  ICreateChatGroupDTO,
  IGetChatDTO,
  IGetGroupChatDTO,
  IJoinRoomDTO,
  ISayHiDTO,
  ISendGroupMessageDTO,
  ISendMessageDTO,
} from "./chat.dto";
import { ChatModel } from "../../DB/models/chat.model";
import { ChatRepository } from "../../DB/repository/chat.repository";
import { UserModel } from "../../DB/models/user.model";
import { UserRepository } from "../../DB/repository/user.repository";
import { Types } from "mongoose";
import { v4 as uuid } from "uuid";
import {
  BadRequestException,
  NotFoundException,
} from "../../Utils/Response/error.response";

export class ChatService {
  private _chatModel = new ChatRepository(ChatModel);
  private _userModel = new UserRepository(UserModel);
  constructor() {}

  //! Rest API
  getChat = async (req: Request, res: Response) => {
    const { userId } = req.params as IGetChatDTO;

    const chat = await this._chatModel.findOne({
      filter: {
        participants: {
          $all: [
            req.user?._id as Types.ObjectId,
            Types.ObjectId.createFromHexString(userId),
          ],
        },
        group: {
          $exists: false,
        },
      },
      options: {
        populate: "participants",
      },
    });

    if (!chat) throw new NotFoundException("Chat not found");

    return res.status(200).json({
      message: "Chat fetched successfully",
      data: {
        chat,
      },
    });
  };

  getGroupChat = async (req: Request, res: Response) => {
    const { groupId } = req.params as IGetGroupChatDTO;

    const chat = await this._chatModel.findOne({
      filter: {
        _id: Types.ObjectId.createFromHexString(groupId),
        group: { $exists: true },
        participants: { $in: [req.user?._id as Types.ObjectId] },
      },
      options: {
        populate: "message.createdBy",
      },
    });

    if (!chat) throw new NotFoundException("group not found");
    return res.status(200).json({
      message: "Chat fetched successfully",
      data: {
        chat,
      },
    });
  };

  createChatGroup = async (req: Request, res: Response) => {
    const { participants, group } = req.body as ICreateChatGroupDTO;

    const dbParticipants = participants.map((participant) => {
      return Types.ObjectId.createFromHexString(participant);
    });

    const users = await this._userModel.find({
      filter: {
        _id: {
          $in: dbParticipants,
        },
        friends: {
          $in: [req.user?._id as Types.ObjectId],
        },
      },
    });
    if (dbParticipants.length !== users.length) {
      console.log({ dbParticipants }, { users });
      throw new BadRequestException("Participants not found");
    }

    const roomId = uuid();

    const [newGroup] =
      (await this._chatModel.create({
        data: [
          {
            createdBy: req.user?._id as Types.ObjectId,
            participants: [...dbParticipants, req.user?._id as Types.ObjectId],

            group,
            roomId,
          },
        ],
      })) || [];
    if (!newGroup) throw new BadRequestException("Chat not created");

    return res.status(200).json({
      message: "newGroup created successfully",
      data: {
        newGroup,
      },
    });
  };

  //IO socket
  sayHi = ({ message, socket, callback, io }: ISayHiDTO) => {
    try {
      console.log(message);

      callback ? callback("I Received your message") : null;
    } catch (error) {
      socket.emit("custom)error", error);
    }
  };

  sendMessage = async ({ content, socket, sendTo, io }: ISendMessageDTO) => {
    try {
      const createdBy = socket.credentials?.user._id as Types.ObjectId;

      const user = await this._userModel.findOne({
        filter: {
          _id: Types.ObjectId.createFromHexString(sendTo),
          friends: { $in: [createdBy] },
        },
      });
      if (!user) throw new NotFoundException("User not found");

      const chat = await this._chatModel.findOneAndUpdate({
        filter: {
          participants: {
            $all: [
              createdBy as Types.ObjectId,
              Types.ObjectId.createFromHexString(sendTo),
            ],
          },
          group: {
            $exists: false,
          },
        },
        update: {
          $addToSet: {
            message: [
              {
                content,
                createdBy,
              },
            ],
          },
        },
      });
      if (!chat) {
        const [newChat] =
          (await this._chatModel.create({
            data: [
              {
                createdBy,
                participants: [
                  createdBy,
                  Types.ObjectId.createFromHexString(sendTo),
                ],
                message: [
                  {
                    content,
                    createdBy,
                  },
                ],
              },
            ],
          })) || [];
        if (!newChat) throw new BadRequestException("Chat not created");
      }
      io.emit("successMessage", { content });
      io.emit("NewMessage", { content, from: socket.credentials?.user._id });
    } catch (error) {
      socket.emit("custom)error", error);
    }
  };

  joinRoom = async ({ roomId, socket, io }: IJoinRoomDTO) => {
    try {
      const chat = await this._chatModel.findOne({
        filter: {
          roomId,
          participants: {
            $in: socket.credentials?.user?._id as Types.ObjectId,
          },
          group: {
            $exists: true,
          },
        },
      });

      if (!chat) throw new NotFoundException("Chat not found");
      socket.join(roomId as string);
    } catch (error) {
      socket.emit("custom)error", error);
    }
  };

  sendGroupMessage = async ({
    content,
    groupId,
    socket,
    io,
  }: ISendGroupMessageDTO) => {
    try {
      const createdBy = socket.credentials?.user._id as Types.ObjectId;
      const chat = await this._chatModel.findOneAndUpdate({
        filter: {
          _id: Types.ObjectId.createFromHexString(groupId),
          group: { $exists: true },
          participants: {
            $in: [createdBy],
          },
        },
        update: {
          $addToSet: {
            message: [
              {
                content,
                createdBy,
              },
            ],
          },
        },
      });
      if (!chat) throw new NotFoundException("Chat not found");
      io.emit("successMessage", { content });
    } catch (error) {
      socket.emit("custom)error", error);
    }
  };
}

export default new ChatService();
