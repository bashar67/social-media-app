import { Socket } from "socket.io";
import { HUserDocument } from "../../DB/models/user.model";
import { JwtPayload } from "jsonwebtoken";

export interface AuthSocket extends Socket {
  credentials?: {
    user: Partial<HUserDocument>;
    decoded: JwtPayload;
  };
}
