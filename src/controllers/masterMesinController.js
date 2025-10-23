import {
  addMasterMesin,
  countAllMasterMesin,
  editMasterMesin,
  getAllMasterMesin,
  getMasterMesinById,
  getMasterMesinByKode,
  removeMasterMesin,
} from "../models/masterMesinModel.js";
import {
  addMasterMesinSchema,
  updateMasterMesinSchema,
} from "../schemas/masterMesinSchema.js";
import { datetime, status } from "../utils/general.js";

export const fetchAllMasterMesin = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const pageNumber = parseInt(page, 10) || 1;
    const limitNumber = parseInt(limit, 10) || 10;

    const offset = (pageNumber - 1) * limitNumber;

    const [masterMesin, totalItems] = await Promise.all([
      getAllMasterMesin({ limit: limitNumber, offset: offset, search: search }),

      countAllMasterMesin({ search: search }),
    ]);

    if (totalItems === 0) {
      return res.status(404).json({
        status: status.NOT_FOUND,
        message: "Data mesin kosong",
        datatime: datetime(),
        master_mesin: [],
        meta: {
          totalItems: 0,
          totalPages: 0,
          currentPage: pageNumber,
          pageSize: limitNumber,
        },
      });
    }

    const totalPages = Math.ceil(totalItems / limitNumber);

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data Mesin berhasil di dapatkan",
      datetime: datetime(),
      master_mesin: masterMesin,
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
    return res.status(500).json({
      status: status.GAGAL,
      message: `Terjadi kesalahan pada server: ${error.message}`,
      datetime: datetime(),
    });
  }
};

export const fetchMasterMesinById = async (req, res) => {
  try {
    const { id } = req.params;
    // console.log(req.params.id);
    const masterMesin = await getMasterMesinById(id);
    // console.log(masterMesin);
    if (!masterMesin) {
      return res.status(404).json({
        status: status.NOT_FOUND,
        message: "Data Mesin tidak ditemukan",
        datetime: datetime(),
      });
    }

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data User berhasil di dapatkan",
      datetime: datetime(),
      master_mesin: masterMesin,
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

export const createMasterMesin = async (req, res) => {
  try {
    const validation = addMasterMesinSchema.safeParse(req.body);

    const isExistingKodeMesin = await getMasterMesinByKode(req.body.kode_mesin);

    if (isExistingKodeMesin) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "Kode mesin sudah digunakan",
        datetime: datetime(),
      });
    }

    if (!validation.success) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "Validasi gagal",
        datetime: datetime(),
        errors: validation.error.errors.map((err) => ({
          field: err.path[0],
          message: err.message,
        })),
      });
    }

    const { kode_mesin, nama_mesin, suhu_maksimal } = validation.data;

    const masterMesin = await addMasterMesin({
      kode_mesin,
      nama_mesin,
      suhu_maksimal,
    });

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data master mesin berhasil dibuat",
      datetime: datetime(),
      master_mesin: masterMesin,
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

export const updateMasterMesin = async (req, res) => {
  try {
    const { id } = req.params;
    const validation = updateMasterMesinSchema.safeParse(req.body);

    console.log(id);

    if (!validation.success) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "Validasi gagal",
        datetime: datetime(),
        errors: validation.error.errors.map((err) => ({
          field: err.path[0],
          message: err.message,
        })),
      });
    }

    const { kode_mesin, nama_mesin, suhu_maksimal } = validation.data;

    // console.log(kode_mesin, nama_mesin, suhu_maksimal);

    const masterMesin = await editMasterMesin({
      id,
      kode_mesin,
      nama_mesin,
      suhu_maksimal,
    });

    console.log(masterMesin);

    return res.status(200).json({
      status: status.SUKSES,
      message: `Data mesin ${kode_mesin} berhasil diperbarui`,
      datetime: datetime(),
      master_mesin: masterMesin,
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

export const destroyMasterMesin = async (req, res) => {
  try {
    const { id } = req.params;
    const numericId = parseInt(id, 10);

    console.log(typeof numericId);
    console.log(id);

    const existing = await getMasterMesinById(numericId);
    if (!existing) {
      return res.status(404).json({
        status: status.NOT_FOUND,
        message: "Data mesin tidak ditemukan",
        datetime: datetime(),
      });
    }

    const masterMesin = await removeMasterMesin(numericId);

    return res.status(200).json({
      status: status.SUKSES,
      message: `Data mesin ${existing.kode_mesin} berhasil dihapus`,
      datetime: datetime(),
      master_mesin: masterMesin,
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
