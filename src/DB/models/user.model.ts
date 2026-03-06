import { HydratedDocument, model, models, Schema, Types } from "mongoose";

import { generateHash } from "../../Utils/Security/hash";
import { emailEvent } from "../../Utils/Events/email.event";

export enum GenderEnum {
  MALE = "MALE",
  FEMALE = "FEMALE",
}

export enum RoleEnum {
  USER = "USER",
  ADMIN = "ADMIN",
}

export interface IUser {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  username: string;
  slug: string;

  email: string;
  confirmEmailOTP?: {
    code: string;
    createdAt: Date;
  };
  confirmedAt?: Date;

  changeCredentialsTime: Date;

  password: string;
  resetPasswordOTP?: string;
  profileImage?: string;
  coverImages: [string];

  phone?: string;
  address?: string;
  gender: GenderEnum;
  role: RoleEnum;
  freezedAt: Date;
  freezedBy?: Types.ObjectId;
  restoreBy?: Types.ObjectId;
  restoredAt?: Date;
  friends: Types.ObjectId[];
  createdAt: Date;
  updatedAt?: Date;
}

export const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true, minlength: 3, maxlength: 30 },
    lastName: { type: String, required: true, minlength: 3, maxlength: 30 },
    slug: { type: String, required: true, minlength: 3, maxlength: 61 },

    email: { type: String, required: true, unique: true },
    confirmEmailOTP: {
      code: String,
      createdAt: Date,
    },
    confirmedAt: Date,
    changeCredentialsTime: Date,
    password: { type: String, required: true },
    resetPasswordOTP: String,
    profileImage: String,
    coverImages: [String],

    phone: String,
    address: String,
    gender: {
      type: String,
      enum: Object.values(GenderEnum),
      default: GenderEnum.MALE,
    },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.USER,
    },
    freezedAt: Date,
    freezedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    restoreBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    restoredAt: Date,
    friends: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

userSchema
  .virtual("username")
  .set(function (value: string) {
    const [firstName, lastName] = value.split(" ") || [];
    this.set({ firstName, lastName, slug: value.replaceAll(/\s/g, "_") });
  })
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  });

//!pre hook to validate slug before saving to database

userSchema.pre(
  "save",
  async function (
    this: HUserDocument & { wasNew: boolean; confirmEmailPlainOtp: string }
  ) {
    this.wasNew = this.isNew;

    if (this.isModified("password")) {
      this.password = await generateHash(this.password);
    }
    if (this.confirmEmailOTP && this.isModified("confirmEmailOTP")) {
      this.confirmEmailPlainOtp = this.confirmEmailOTP?.code as string;
      this.confirmEmailOTP.code = await generateHash(
        this.confirmEmailOTP?.code as string
      );
    }
  }
);

userSchema.post("save", function (doc, next) {
  const that = this as unknown as HUserDocument & {
    wasNew: boolean;
    confirmEmailPlainOtp?: string;
  };
  if (that.wasNew && that.confirmEmailPlainOtp) {
    emailEvent.emit("confirmEmail", {
      to: this.email,
      username: this.username,
      otp: that.confirmEmailPlainOtp,
    });
  }

  next();
});

userSchema.pre(["find", "findOne"], function (next) {
  const query = this.getQuery();
  if (query.paranoId === false) {
    this.setQuery({ ...query });
  } else {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }
});

export const UserModel = models.User || model("User", userSchema);
/**
 * Hydrated Document Type for IUser make your interface has all mongoose document methods
 *  and properties and virtuals and features
 */

export type HUserDocument = HydratedDocument<IUser>;
