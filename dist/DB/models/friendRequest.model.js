"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendReqModel = exports.friendReqSchema = void 0;
const mongoose_1 = require("mongoose");
exports.friendReqSchema = new mongoose_1.Schema({
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    sendTo: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    acceptedAt: Date,
    createdAt: Date,
    updatedAt: Date,
}, { timestamps: true });
exports.friendReqModel = mongoose_1.models.Friends || (0, mongoose_1.model)("Friends", exports.friendReqSchema);
