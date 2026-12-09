// Login logic shared by the JSON API (routes/auth.js) and the
// server-rendered pages (routes/account.js).
import argon2 from "argon2";
import { getPasswordHash } from "./model/users.js";

const WEEK_IN_MS = 1000 * 60 * 60 * 24 * 7;

/** Options for the session `token` cookie. @type {import("express").CookieOptions} */
export const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  maxAge: WEEK_IN_MS,
};

/**
 * Hashes a password for storing in users.hash. Use verifyLogin to check it.
 * @param {string} password
 * @returns {Promise<string>}
 */
export const hashPassword = (password) => argon2.hash(password);

/**
 * Checks a username and password.
 * Returns the user's id, or null if the username doesn't exist or the
 * password is wrong (callers should show the same message for both).
 * Throws only on unexpected errors, e.g. the database being unreachable.
 * @param {import("pg").Pool | import("pg").PoolClient} db
 * @param {unknown} username
 * @param {unknown} password
 * @returns {Promise<number | null>}
 */
export async function verifyLogin(db, username, password) {
  if (typeof username !== "string" || typeof password !== "string") {
    return null;
  }
  const user = await getPasswordHash(db, username);
  if (!user) return null; // no such user (query returns undefined, not null)
  return (await argon2.verify(user.hash, password)) ? user.id : null;
}
