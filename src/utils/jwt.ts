import { Types } from "mongoose";
import { User } from "../models/user.model";
import jwt from "jsonwebtoken";
import { SECRET } from "./env";

export interface UserToken extends Omit<User, "password" | "activation_code" | "is_active" | "email" | "fullName" | "profil_picture" | "username"> {
    id? : Types.ObjectId;
}

export const generateToken = (user: UserToken): string => {
    const token = jwt.sign(user, SECRET, {
        expiresIn: "1h",
    });

    return token;
}

export const getUserData = (token : string) => {
    const user = jwt.verify(token, SECRET) as UserToken;
    return user;
}