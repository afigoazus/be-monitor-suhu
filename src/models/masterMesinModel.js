import { db } from "../core/config/knex.js";
import { datetime } from "../utils/general.js";

/**
 * Filter Helper
 */
const applySearchFilters = (queryBuilder, search) => {
  if (search) {
    queryBuilder.where(function () {
      this.where("kode_mesin", "LIKE", `%${search}%`).orWhere(
        "nama_mesin",
        "LIKE",
        `%${search}%`
      );
    });
  }
};

/**
 * Get all master mesin
 **/
export const getAllMasterMesin = async ({
  limit = 10,
  offset = 0,
  search = "",
}) => {
  const query = db("master_mesin")
    .select("*")
    .limit(limit)
    .offset(offset)
    .orderBy("created_at", "asc");

  applySearchFilters(query, search);

  return query;
};

export const countAllMasterMesin = async ({ search = "" }) => {
  const query = db("master_mesin");

  applySearchFilters(query, search);

  const result = await query.count("* as count");

  return parseInt(result[0].count, 10);
};

/**
 * Get mesin by ID
 **/
export const getMasterMesinById = async (id) =>
  db("master_mesin").where({ id }).first();

/**
 * Get master mesin by kode Helper
 */
export const getMasterMesinByKode = async (kode_mesin) =>
  db("master_mesin").where({ kode_mesin }).first();

/**
 * Create new mesin
 **/
export const addMasterMesin = async ({
  kode_mesin,
  nama_mesin,
  suhu_maksimal,
}) => {
  const [id] = await db("master_mesin").insert({
    kode_mesin,
    nama_mesin,
    suhu_maksimal,
  });

  return db("master_mesin").where({ id }).first();
};

/**
 * Update existing mesin
 **/
export const editMasterMesin = async ({
  id,
  kode_mesin,
  nama_mesin,
  suhu_maksimal,
}) => {
  await db("master_mesin")
    .where({ id })
    .update({ kode_mesin, nama_mesin, suhu_maksimal, updated_at: datetime() });
  return db("master_mesin").where({ id }).first();
};

/**
 * Delete existing mesin
 **/
export const removeMasterMesin = async (id) => {
  await db("master_mesin").where({ id }).delete();
  return db("master_mesin").where({ id }).first();
};
