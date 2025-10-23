import { z } from "zod";
import { getUserByEmail } from "../models/userModel.js";
import { db } from "../core/config/knex.js";

export const addUserSchema = z
  .object({
    name: z
      .string()
      .min(3, "Nama minimal 3 karakter")
      .max(100, "Nama user maksimal 100 karakter"),
    email: z.string().email("Email tidak valid"),
    password: z.string().min(8, "Password minimal 8 karakter"),
    role: z.enum(["admin", "user"], "role tidak valid").default("user"),
  })
  .refine(
    async (data) => {
      const user = await getUserByEmail(data.email);
      return !user;
    },
    {
      message: "Email sudah digunakan oleh pengguna lain",
      path: ["email"],
    }
  );

export const updateUserSchema = (userIdToExclude) => {
  return z
    .object({
      name: z
        .string()
        .min(3, "Nama user minimal 3 karakter")
        .max(100, "Nama user maksimal 100 karakter")
        .optional(),
      email: z.string().email().optional(),
      password: z.string().min(8, "Password minimal 8 karakter").optional(),
      role: z
        .enum(["admin", "user"], "Role tidak valid")
        .default("user")
        .optional(),
    })
    .refine(
      async (data) => {
        if (!data.email) {
          return true;
        }

        const existingUser = await db("users")
          .where("email", data.email)
          .andWhere("id", "!=", userIdToExclude)
          .first();

        return !existingUser;
      },
      {
        message: "Email sudah digunakan oleh pengguna lain",
        path: ["email"],
      }
    );
};
