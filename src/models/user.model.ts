import mongoose, { Document } from "mongoose";
import { NextFunction } from "express";
import bcrypt from "bcrypt";
import { encrypt } from "../utils/encription";

export interface User {
  fullName: string;
  username: string;
  email: string;
  password: string;
  role: string;
  profile_picture : string;
  activation_code: string;
  is_active: boolean;
}

const Schema = mongoose.Schema;

const UserSchema = new Schema<User>(
  {
    fullName: {
      type: Schema.Types.String,
      required: true,
    },
    username: {
      type: Schema.Types.String,
      required: true,
    },
    email: {
      type: Schema.Types.String,
      required: true,
    },
    password: {
      type: Schema.Types.String,
      required: true,
    },
    role: {
      type: Schema.Types.String,
      enum: ["admin", "user"],
      default: "user",
    },
    profile_picture : {
      type : Schema.Types.String,
      default : "user.jpg"
    },
    activation_code: {
      type: Schema.Types.String,
    },
    is_active: {
      type: Schema.Types.Boolean,
    },
  },
  {
    timestamps: true,
  }
);

// Encrypt User Password
UserSchema.pre("save", async function () {
  const user = this;

  // Hanya hash jika password berubah/baru
  if (user.isModified("password")) {
    user.password = await bcrypt.hash(user.password, 12);
  }

  // Tidak perlu next(), Mongoose tahu ini selesai saat Promise resolve
});
const UserModel = mongoose.model("Users", UserSchema);

export default UserModel;
