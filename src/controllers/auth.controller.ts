import { Request, Response } from "express";
import { parseAsync, z } from "zod";
import UserModel from "../models/user.model";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt";
import { IReqUser } from "../middlewares/authMiddleware";

const RegisterSchema = z
  .object({
    fullName: z.string().min(3, "Fullname minimal 3 karakter"),
    username: z.string().min(3, "Username minimal 3 karakter"),
    email: z.string().email("Format email tidak valid"),
    password: z.string().min(8, "Password minimal 8 karakter"),
    confirmPassword: z
      .string()
      .min(8, "Konfirmasi password minimal 8 karakter"),
  })
  .refine((data) => data.confirmPassword === data.password, {
    message: "Password don't match",
    path: ["confirmPassword"],
  });

type Register = z.infer<typeof RegisterSchema>;

const LoginSchema = z.object({
  identifier: z.string().min(1, "Username atau Email minimal 1 karakter"),
  password: z.string().min(1, "Password minimal 1 karakter"),
});

export default {
  async register(req: Request, res: Response) {
    try {
      const dataUser = await RegisterSchema.parseAsync(req.body);

      const { fullName, username, email, password } = dataUser;

      const createdUser = await UserModel.create({
        fullName,
        username,
        email,
        password,
      });

      // Lebih ringkas nya bisa gunakan
      // const createdUser = await UserModel.create({data})

      return res.status(201).json({
        message: "Succes registration",
        data: {
          createdUser,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: error.flatten().fieldErrors,
          data: null,
        });
      }

      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  },

  async login(req: Request, res: Response) {
    try {
      // Mengambil data user yang di field login nya
      const dataUser = await LoginSchema.parseAsync(req.body);

      const { identifier, password } = dataUser;

      // Debug Mencari Identifier User
      console.log("Mencari user dengan identifier", identifier);

      const user = await UserModel.findOne({
        $or: [
          {
            email: identifier,
          },
          {
            username: identifier,
          },
        ],
      });

      if (!user) {
        return res.status(401).json({
          message: "Invalid identifier or password",
          data: null,
        });
      }

      // Validasi Password
      let isPasswordMatch = false;

      const isHashed = user.password.startsWith("$2b");

      if (isHashed) {
        isPasswordMatch = await bcrypt.compare(password, user.password);
      } else {
        if (password === user.password) {
          const newHash = await bcrypt.hash(user.password, 12);

          user.password = newHash;

          await user.save();

          isPasswordMatch = true;
        }
      }

      if (!isPasswordMatch) {
        return res.status(401).json({
          message: "Invalid identifier or password",
          data: null,
        });
      }

      // Generate JWT
      const token = generateToken({
        id: user._id,
        role: user.role,
        profile_picture: user.profile_picture,
      });

      return res.status(200).json({
        message: "Login Success",
        data: token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: error.flatten().fieldErrors,
          data: null,
        });
      }

      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  },

  async me(req: IReqUser, res: Response) {
    try {
      const user = req.user;

      const result = await UserModel.findById(user?.id);

      return res.status(200).json({
        message: "Success get user profile",
        data: result,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: error.flatten().fieldErrors,
          data: null,
        });
      }

      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  },
};
