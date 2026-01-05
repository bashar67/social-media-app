import express from "express";
import type { Express, Request, Response } from "express"; // interface imports
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { config } from "dotenv";
import authRouter from "./Modules/Auth/auth.controller";
import userRouter from "./Modules/User/user.controller";
import {
  BadRequestException,
  globalErrorHandler,
} from "./Utils/Response/error.response";
import connectDB from "./DB/connection";
import { createGetPresignedUrl, getFile } from "./Utils/multer/s3.config";
import { promisify } from "node:util";
import { pipeline } from "node:stream";

const createS3WriteStreamPipe = promisify(pipeline);

config({ path: path.resolve("./Config/.env.dev") });
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    status: 429,
    message: "Too many requests, please try again later.",
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
});

export const bootstrap = async () => {
  const app: Express = express();
  const PORT = Number(process.env.PORT) || 5000;

  app.use(cors(), express.json(), helmet());
  app.use(limiter);
  await connectDB();

  //& get assets with normal way
  app.get("/upload/*path", async (req: Request, res: Response) => {
    //^ return the path as an array of string , use * ti ignore /
    const { path } = req.params as unknown as { path: string[] };
    const { downloadName } = req.query;

    const Key = path.join("/");
    const s3Response = await getFile({ Key });
    if (!s3Response?.Body) throw new BadRequestException("fail to get");

    res.setHeader(
      "Content-Type",
      `${s3Response.ContentType}` || "application/octet-stream"
    );
    if (downloadName) {
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=${downloadName}`
      );
    }

    return await createS3WriteStreamPipe(
      s3Response.Body as NodeJS.ReadableStream,
      res
    );
  });

  //& get assets with presigned url
  app.get("/upload/pre-signed/*path", async (req: Request, res: Response) => {
    const { downloadName, download } = req.query as {
      download?: string;
      downloadName?: string;
    };

    const { path } = req.params as unknown as { path: string[] };
    const Key = path.join("/");

    const url = await createGetPresignedUrl({
      Key,
      downloadName: downloadName as string,
      download: download as string,
    });

    return res.status(200).json({ message: "done", url });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/user", userRouter);

  app.get("/", (req: Request, res: Response) => {
    res.status(200).json({ message: "hello world!" });
  });

  app.use("/*dummy", (req: Request, res: Response) => {
    res.status(404).json({ message: "Not Found" });
  });

  app.use(globalErrorHandler);

  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
};
