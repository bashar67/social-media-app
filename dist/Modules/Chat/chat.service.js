"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const chat_model_1 = require("../../DB/models/chat.model");
const chat_repository_1 = require("../../DB/repository/chat.repository");
const user_model_1 = require("../../DB/models/user.model");
const user_repository_1 = require("../../DB/repository/user.repository");
const mongoose_1 = require("mongoose");
const uuid_1 = require("uuid");
const error_response_1 = require("../../Utils/Response/error.response");
class ChatService {
    _chatModel = new chat_repository_1.ChatRepository(chat_model_1.ChatModel);
    _userModel = new user_repository_1.UserRepository(user_model_1.UserModel);
    constructor() { }
    getChat = async (req, res) => {
        const { userId } = req.params;
        const chat = await this._chatModel.findOne({
            filter: {
                participants: {
                    $all: [
                        req.user?._id,
                        mongoose_1.Types.ObjectId.createFromHexString(userId),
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
        if (!chat)
            throw new error_response_1.NotFoundException("Chat not found");
        return res.status(200).json({
            message: "Chat fetched successfully",
            data: {
                chat,
            },
        });
    };
    getGroupChat = async (req, res) => {
        const { groupId } = req.params;
        const chat = await this._chatModel.findOne({
            filter: {
                _id: mongoose_1.Types.ObjectId.createFromHexString(groupId),
                group: { $exists: true },
                participants: { $in: [req.user?._id] },
            },
            options: {
                populate: "message.createdBy",
            },
        });
        if (!chat)
            throw new error_response_1.NotFoundException("group not found");
        return res.status(200).json({
            message: "Chat fetched successfully",
            data: {
                chat,
            },
        });
    };
    createChatGroup = async (req, res) => {
        const { participants, group } = req.body;
        const dbParticipants = participants.map((participant) => {
            return mongoose_1.Types.ObjectId.createFromHexString(participant);
        });
        const users = await this._userModel.find({
            filter: {
                _id: {
                    $in: dbParticipants,
                },
                friends: {
                    $in: [req.user?._id],
                },
            },
        });
        if (dbParticipants.length !== users.length) {
            console.log({ dbParticipants }, { users });
            throw new error_response_1.BadRequestException("Participants not found");
        }
        const roomId = (0, uuid_1.v4)();
        const [newGroup] = (await this._chatModel.create({
            data: [
                {
                    createdBy: req.user?._id,
                    participants: [...dbParticipants, req.user?._id],
                    group,
                    roomId,
                },
            ],
        })) || [];
        if (!newGroup)
            throw new error_response_1.BadRequestException("Chat not created");
        return res.status(200).json({
            message: "newGroup created successfully",
            data: {
                newGroup,
            },
        });
    };
    sayHi = ({ message, socket, callback, io }) => {
        try {
            console.log(message);
            callback ? callback("I Received your message") : null;
        }
        catch (error) {
            socket.emit("custom)error", error);
        }
    };
    sendMessage = async ({ content, socket, sendTo, io }) => {
        try {
            const createdBy = socket.credentials?.user._id;
            const user = await this._userModel.findOne({
                filter: {
                    _id: mongoose_1.Types.ObjectId.createFromHexString(sendTo),
                    friends: { $in: [createdBy] },
                },
            });
            if (!user)
                throw new error_response_1.NotFoundException("User not found");
            const chat = await this._chatModel.findOneAndUpdate({
                filter: {
                    participants: {
                        $all: [
                            createdBy,
                            mongoose_1.Types.ObjectId.createFromHexString(sendTo),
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
                const [newChat] = (await this._chatModel.create({
                    data: [
                        {
                            createdBy,
                            participants: [
                                createdBy,
                                mongoose_1.Types.ObjectId.createFromHexString(sendTo),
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
                if (!newChat)
                    throw new error_response_1.BadRequestException("Chat not created");
            }
            io.emit("successMessage", { content });
            io.emit("NewMessage", { content, from: socket.credentials?.user._id });
        }
        catch (error) {
            socket.emit("custom)error", error);
        }
    };
    joinRoom = async ({ roomId, socket, io }) => {
        try {
            const chat = await this._chatModel.findOne({
                filter: {
                    roomId,
                    participants: {
                        $in: socket.credentials?.user?._id,
                    },
                    group: {
                        $exists: true,
                    },
                },
            });
            if (!chat)
                throw new error_response_1.NotFoundException("Chat not found");
            socket.join(roomId);
        }
        catch (error) {
            socket.emit("custom)error", error);
        }
    };
    sendGroupMessage = async ({ content, groupId, socket, io, }) => {
        try {
            const createdBy = socket.credentials?.user._id;
            const chat = await this._chatModel.findOneAndUpdate({
                filter: {
                    _id: mongoose_1.Types.ObjectId.createFromHexString(groupId),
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
            if (!chat)
                throw new error_response_1.NotFoundException("Chat not found");
            io.emit("successMessage", { content });
        }
        catch (error) {
            socket.emit("custom)error", error);
        }
    };
}
exports.ChatService = ChatService;
exports.default = new ChatService();
