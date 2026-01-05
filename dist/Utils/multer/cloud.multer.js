"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudFileUpload = exports.StorageEnum = exports.filleValidation = void 0;
const multer_1 = __importDefault(require("multer"));
const node_os_1 = __importDefault(require("node:os"));
const uuid_1 = require("uuid");
const error_response_1 = require("../Response/error.response");
exports.filleValidation = {
    images: ["image/jpg", "image/jpeg", "image/png", "image/gif"],
    videos: [
        "video/mp4",
        "video/avi",
        "video/mov",
        "video/wmv",
        "video/flv",
        "video/webm",
    ],
    pdf: ["application/pdf"],
    docs: [
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
};
var StorageEnum;
(function (StorageEnum) {
    StorageEnum["MEMORY"] = "MEMORY";
    StorageEnum["DISK"] = "DISK";
})(StorageEnum || (exports.StorageEnum = StorageEnum = {}));
const cloudFileUpload = ({ validation = [], storageApproach = StorageEnum.MEMORY, maxFileSize = 2, }) => {
    const storage = storageApproach === StorageEnum.MEMORY
        ? multer_1.default.memoryStorage()
        : multer_1.default.diskStorage({
            destination: node_os_1.default.tmpdir(),
            filename: (req, file, cb) => {
                cb(null, `${(0, uuid_1.v4)()}-${file.originalname}`);
            },
        });
    function fileFilter(req, file, cb) {
        if (!validation.includes(file.mimetype)) {
            cb(new error_response_1.BadRequestException("Invalid file type"));
        }
        return cb(null, true);
    }
    console.log(node_os_1.default.tmpdir());
    return (0, multer_1.default)({
        fileFilter,
        limits: { fileSize: maxFileSize * 1024 * 1024 },
        storage,
    });
};
exports.cloudFileUpload = cloudFileUpload;
