"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = void 0;
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const node_path_1 = __importDefault(require("node:path"));
const dotenv_1 = require("dotenv");
const auth_controller_1 = __importDefault(require("./Modules/Auth/auth.controller"));
const user_controller_1 = __importDefault(require("./Modules/User/user.controller"));
const post_controller_1 = __importDefault(require("./Modules/Post/post.controller"));
const chat_controller_1 = __importDefault(require("./Modules/Chat/chat.controller"));
const error_response_1 = require("./Utils/Response/error.response");
const connection_1 = __importDefault(require("./DB/connection"));
const s3_config_1 = require("./Utils/multer/s3.config");
const node_util_1 = require("node:util");
const node_stream_1 = require("node:stream");
const gateway_1 = require("./Modules/gateway/gateway");
const createS3WriteStreamPipe = (0, node_util_1.promisify)(node_stream_1.pipeline);
(0, dotenv_1.config)({ path: node_path_1.default.resolve("./Config/.env.dev") });
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        status: 429,
        message: "Too many requests, please try again later.",
    },
    standardHeaders: true,
});
const bootstrap = async () => {
    const app = (0, express_1.default)();
    const PORT = Number(process.env.PORT) || 5000;
    app.use((0, cors_1.default)(), express_1.default.json(), (0, helmet_1.default)());
    app.use(limiter);
    await (0, connection_1.default)();
    app.get("/upload/*path", async (req, res) => {
        const { path } = req.params;
        const { downloadName } = req.query;
        const Key = path.join("/");
        const s3Response = await (0, s3_config_1.getFile)({ Key });
        if (!s3Response?.Body)
            throw new error_response_1.BadRequestException("fail to get");
        res.setHeader("Content-Type", `${s3Response.ContentType}` || "application/octet-stream");
        if (downloadName) {
            res.setHeader("Content-Disposition", `attachment; filename=${downloadName}`);
        }
        return await createS3WriteStreamPipe(s3Response.Body, res);
    });
    app.get("/upload/pre-signed/*path", async (req, res) => {
        const { downloadName, download } = req.query;
        const { path } = req.params;
        const Key = path.join("/");
        const url = await (0, s3_config_1.createGetPresignedUrl)({
            Key,
            downloadName: downloadName,
            download: download,
        });
        return res.status(200).json({ message: "done", url });
    });
    app.get("/test-s3", async (req, res) => {
        const { Key } = req.query;
        const results = await (0, s3_config_1.deleteFile)({ Key: Key });
        return res.status(200).json({ message: "done", results });
    });
    app.get("/test", async (req, res) => {
        const results = await (0, s3_config_1.deleteFiles)({
            urls: [
                "SOCIAL_MEDIA_APP/users/69f1jpweosa324325nj675/728d8d4f-453q-q14f-7492c5c19716-presigned-fille3.jpeg",
                "SOCIAL_MEDIA_APP/users/69f1jpweosa324325nj675/728d8d4f-453q-q14f-7492c5c19716-presigned-fille3.jpeg",
            ],
        });
        return res.status(200).json({ message: "done", results });
    });
    app.use("/api/v1/auth", auth_controller_1.default);
    app.use("/api/v1/user", user_controller_1.default);
    app.use("/api/v1/post", post_controller_1.default);
    app.use("/api/v1/chat", chat_controller_1.default);
    app.get("/", (req, res) => {
        res.status(200).json({ message: "hello world!" });
    });
    app.use("/*dummy", (req, res) => {
        res.status(404).json({ message: "Not Found" });
    });
    app.use(error_response_1.globalErrorHandler);
    const httpServer = app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
    (0, gateway_1.initializeSocketServer)(httpServer);
    console.log("socket initialized");
};
exports.bootstrap = bootstrap;
