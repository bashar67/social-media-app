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
const error_response_1 = require("./Utils/Response/error.response");
const connection_1 = __importDefault(require("./DB/connection"));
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
    app.use("/api/v1/auth", auth_controller_1.default);
    app.use("/api/v1/user", user_controller_1.default);
    app.get("/", (req, res) => {
        res.status(200).json({ message: "hello world!" });
    });
    app.use("/*dummy", (req, res) => {
        res.status(404).json({ message: "Not Found" });
    });
    app.use(error_response_1.globalErrorHandler);
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
};
exports.bootstrap = bootstrap;
