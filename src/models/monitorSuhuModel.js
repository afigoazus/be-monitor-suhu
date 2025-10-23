import { db } from "../core/config/knex.js";
import { formatMariaDBDatetime } from "../utils/formatDate.js";

/**
 * Search Filter Helper
 */
const applySearchFilters = (queryBuilder, search) => {
  if (search) {
    queryBuilder.where("master_mesin.kode_mesin", "LIKE", `%${search}%`);
  }
};

/**
 * Date Filter Helper
 */
export const applyDateFilters = (queryBuilder, startDate, endDate) => {
  if (startDate) {
    queryBuilder.where("monitor_suhu.tanggal_input", ">=", new Date(startDate));
  }

  if (endDate) {
    const endOfDay = new Date(endDate);
    endOfDay.setHours(23, 59, 59, 999);
    queryBuilder.where("monitor_suhu.tanggal_input", "<=", endOfDay);
  }
};

export const countAllMonitorSuhu = async ({
  search = "",
  startDate = "",
  endDate = "",
}) => {
  const baseQuery = db("monitor_suhu").join(
    "master_mesin",
    "monitor_suhu.id_mesin",
    "=",
    "master_mesin.id"
  );

  applySearchFilters(baseQuery, search);
  applyDateFilters(baseQuery, startDate, endDate);

  const result = await baseQuery.count("monitor_suhu.id as total").first();

  return parseInt(result.total);
};

/**
 * Get all master mesin
 **/
export const getAllMonitorSuhu = async ({
  page = 1,
  limit = 10,
  offset = 0,
  search = "",
  startDate = "",
  endDate = "",
}) => {
  const baseQuery = db("monitor_suhu").join(
    "master_mesin",
    "monitor_suhu.id_mesin",
    "=",
    "master_mesin.id"
  );

  applySearchFilters(baseQuery, search);
  applyDateFilters(baseQuery, startDate, endDate);

  const data = await baseQuery
    .select(
      "monitor_suhu.id",
      "monitor_suhu.id_mesin",
      "monitor_suhu.tanggal_input",
      "master_mesin.kode_mesin",
      "monitor_suhu.keterangan_suhu"
    )
    .orderBy("monitor_suhu.tanggal_input", "asc")
    .limit(limit)
    .offset(offset);

  return data;
};
// db("monitor_suhu")
//   .join("master_mesin", "monitor_suhu.id_mesin", "=", "master_mesin.id")
//   .select(
//     "monitor_suhu.id",
//     "monitor_suhu.id_mesin",
//     "monitor_suhu.tanggal_input",
//     "master_mesin.kode_mesin",
//     "monitor_suhu.keterangan_suhu"
//   );

/**
 * Get mesin by ID
 **/
export const getMonitorSuhuById = async (id) =>
  db("monitor_suhu")
    .join("master_mesin", "monitor_suhu.id_mesin", "=", "master_mesin.id")
    .select(
      "monitor_suhu.id",
      "monitor_suhu.id_mesin",
      "monitor_suhu.tanggal_input",
      "master_mesin.kode_mesin",
      "monitor_suhu.keterangan_suhu"
    )
    .where({ "monitor_suhu.id": id })
    .first();
// db("monitor_suhu").where({ id }).first();

/**
 * Create new mesin
 **/
export const addMonitorSuhu = async ({
  id_mesin,
  tanggal_input,
  // waktu_input,
  keterangan_suhu,
}) => {
  const [id] = await db("monitor_suhu").insert({
    id_mesin,
    tanggal_input: formatMariaDBDatetime(tanggal_input),
    // waktu_input,
    keterangan_suhu,
  });
  return db("monitor_suhu")
    .join("master_mesin", "monitor_suhu.id_mesin", "=", "master_mesin.id")
    .select(
      "monitor_suhu.id",
      "monitor_suhu.id_mesin",
      "monitor_suhu.tanggal_input",
      "master_mesin.kode_mesin",
      "monitor_suhu.keterangan_suhu"
    )
    .where({ "monitor_suhu.id": id })
    .first();
};

/**
 * Update existing mesin
 **/
export const editMonitorSuhu = async ({
  id,
  id_mesin,
  tanggal_input,
  keterangan_suhu,
}) => {
  await db("monitor_suhu")
    .where({ id })
    .update({
      id_mesin,
      tanggal_input: formatMariaDBDatetime(tanggal_input),
      keterangan_suhu,
    });
  return db("monitor_suhu")
    .join("master_mesin", "monitor_suhu.id_mesin", "=", "master_mesin.id")
    .select(
      "monitor_suhu.id",
      "monitor_suhu.id_mesin",
      "monitor_suhu.tanggal_input",
      "master_mesin.kode_mesin",
      "monitor_suhu.keterangan_suhu"
    )
    .where({ "monitor_suhu.id": id })
    .first();
};

/**
 * Delete existing mesin
 **/
export const removeMonitorSuhu = async ({ id }) => {
  await db("monitor_suhu").where({ id }).delete();
  // return db("monitor_suhu").where({ id }).first();
};
