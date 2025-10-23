import { db } from "../core/config/knex.js";

/**
 * Filter Helper
 */
const applySearchFilters = (queryBuilder, search) => {
  if (search) {
    queryBuilder.where(function () {
      this.where("name", "LIKE", `%${search}%`).orWhere(
        "email",
        "LIKE",
        `%${search}%`
      );
    });
  }
};

/**
 * Count all users Helper
 */
export const countAllUsers = async ({ search = "" }) => {
  const query = db("users");

  applySearchFilters(query, search);

  const result = await query.count("* as count");

  return parseInt(result[0].count, 10);
};

/**
 * Get all users
 **/
export const getAllUsers = async ({ limit = 10, offset = 0, search = "" }) => {
  const query = db("users")
    .select("*")
    .limit(limit)
    .offset(offset)
    .orderBy("id", "asc");

  applySearchFilters(query, search);

  return query;
};

/**
 * Get user by ID
 **/
export const getUserById = async (id) => db("users").where({ id }).first();

/**
 * Get user by email
 **/
export const getUserByEmail = async (email) =>
  db("users").where({ email }).first();

/**
 * Create new user
 **/
export const addUser = async ({ name, email, password, role = "user" }) => {
  const [id] = await db("users").insert({ name, email, password, role });
  return db("users").where({ id }).first();
};

/**
 * Update existing user
 **/

export const editUser = async ({ id, dataToUpdate }) => {
  await db("users").where({ id }).update(dataToUpdate);
  return db("users").where({ id }).first();
};

/**
 * Delete existing user
 */
export const removeUsers = async (id) => {
  await db("users").where({ id }).delete();
  return db("users").where({ id }).first();
};
