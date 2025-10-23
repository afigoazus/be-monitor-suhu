import { z } from "zod";
import {
  getAllUsers,
  getUserByEmail,
  addUser,
  editUser,
  removeUsers,
  getUserById,
  countAllUsers,
} from "../models/userModel.js";
// import { registerSchema } from "../schemas/authSchema.js";
import { addUserSchema, updateUserSchema } from "../schemas/userSchema.js";
import { datetime, status } from "../utils/general.js";
import { hashPassword } from "../utils/hash.js";

export const fetchAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const pageNumber = parseInt(page, 10) || 1;
    const limitNumber = parseInt(limit, 10) || 10;

    const offset = (pageNumber - 1) * limitNumber;

    const [users, totalItems] = await Promise.all([
      getAllUsers({ limit: limitNumber, offset: offset, search: search }),

      countAllUsers({ search: search }),
    ]);

    // const users = await getAllUsers();

    if (users.length === 0) {
      res.status(404).json({
        status: status.NOT_FOUND,
        message: "Data User kosong",
        datetime: datetime(),
        users: [],
        meta: {
          totalItems: 0,
          totalPages: 0,
          currentPage: pageNumber,
          pageSize: limitNumber,
          searchQuery: search,
        },
      });
    }

    const totalPages = Math.ceil(totalItems / limitNumber);

    res.status(200).json({
      status: status.SUKSES,
      message: "Data User berhasil di dapatkan",
      datetime: datetime(),
      users: users.filter((password) => delete password.password),
      meta: {
        totalItems: totalItems,
        totalPages: totalPages,
        currentPage: pageNumber,
        pageSize: limitNumber,
        searchQuery: search,
      },
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      status: status.GAGAL,
      message: `Terjadi kesalahan pada server: ${error.message}`,
      datetime: datetime(),
    });
  }
};

export const fetchUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const userData = await getUserById(id);

    if (!userData) {
      return res.status(404).json({
        status: status.NOT_FOUND,
        message: "Data user tidak ditemukan",
        datetime: datetime(),
      });
    }

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data user berhasil di dapatkan",
      datetime: datetime(),
      user: userData,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      status: status.GAGAL,
      message: `Terjadi kesalahan pada server: ${error.message}`,
      datetime: datetime(),
    });
  }
};

export const fetchUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;

    const userData = await getUserByEmail(email);

    if (!userData) {
      return res.status(404).json({
        status: status.NOT_FOUND,
        message: "Data user tidak ditemukan",
        datetime: datetime(),
      });
    }

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data user berhasil di dapatkan",
      datetime: datetime(),
      user: userData,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      status: status.GAGAL,
      message: `Terjadi kesalahan pada server: ${error.message}`,
      datetime: datetime(),
    });
  }
};

export const createNewUser = async (req, res) => {
  try {
    const validatedData = await addUserSchema.parseAsync(req.body);

    const { name, email, password, role } = validatedData;

    const existingUserEmail = await getUserByEmail(req.body.email);

    if (existingUserEmail) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "Email sudah digunakan pengguna lain",
        datetime: datetime(),
      });
    }

    const hashedPassword = await hashPassword(password);

    const user = await addUser({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data user berhasil ditambahkan",
      datetime: datetime(),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "Validasi gagal",
        datetime: datetime(),
        errors: error.errors.map((err) => ({
          field: err.path[0],
          message: err.message,
        })),
      });
    }

    return res.status(500).json({
      status: status.GAGAL,
      message: `Terjadi kesalahan pada server: ${error.message}`,
      datetime: datetime(),
    });
  }
};

export const updateUsers = async (req, res) => {
  try {
    const { id } = req.params;
    const createUpdateUserSchema = updateUserSchema(id);
    const validatedData = await createUpdateUserSchema.parseAsync(req.body);

    const { name, email, password, role } = validatedData;

    const dataToUpdate = {
      name,
      email,
      role,
    };

    if (password) {
      const hashedPassword = await hashPassword(password);
      dataToUpdate.password = hashedPassword;
    }

    const userData = await editUser({
      id,
      dataToUpdate,
    });

    console.log(userData);

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data user berhasil diperbarui",
      datetime: datetime(),
      user: userData,
    });
  } catch (error) {
    console.error(error.message);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "Validasi gagal",
        datetime: datetime(),
        error: error.errors.map((err) => ({
          field: err.path[0],
          message: err.message,
        })),
      });
    }

    return res.status(500).json({
      status: status.GAGAL,
      message: `Terjadi kesalahan pada server: ${error.message}`,
      datetime: datetime(),
    });
  }
};

export const destroyUsers = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await getUserById(id);

    if (!existing) {
      return res.status(404).json({
        status: status.NOT_FOUND,
        message: "Data user tidak ditemukan",
        datetime: datetime(),
      });
    }

    const removeUser = await removeUsers(id);

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data user berhasil dihapus",
      datetime: datetime(),
      user: removeUser,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      status: status.GAGAL,
      message: `Terjadi kesalahan pada server ${error.message}`,
      datetime: datetime(),
    });
  }
};
