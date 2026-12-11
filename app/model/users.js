import pg from "pg";
import { one, query } from "../db/index.js";

/**
 * @param {pg.Pool | pg.PoolClient} pool
 * @returns {Promise<any>}
 */
export const create = (pool, { username, email, passwordHash }) =>
  query(
    pool,
    `INSERT INTO users (username, email, hash) VALUES ($1, $2, $3) RETURNING id, username, created_at`,
    [username, email || null, passwordHash],
  );

/**
 * @param {pg.Pool | pg.PoolClient } pool
 * @param {{ username: string, email?: string, passwordHash: string }} user
 * @returns {Promise<import("pg").QueryResult<import("./index.d.ts").User>>}
 */
export const update = (pool, { username?, email?, passwordHash? }) =>
  query(
    pool,
    `UPDATE users SET email = $1, hash = $2 WHERE username = $3 RETURNING id, username, email, created_at`,
    [email || null, passwordHash, username],
  );

/**
 * @param {pg.Pool | pg.PoolClient } pool
 * @param {string} username
 * TODO: this is ugly...
 *
 * @returns {Promise<import("pg").QueryResult<import("./index.d.ts").User>>}
 */
export const findByUsername = (pool, username) =>
  query(
    pool,
    `SELECT id, username, email active, created_at FROM users WHERE username = $1`,
    [username],
  );

/**
 * @param {pg.Pool | pg.PoolClient } pool
 * @param {string} username
 * validates a user by password hash
 * @returns {Promise<any>}
 */
export const getPasswordHash = (pool, username) =>
  one(pool, `SELECT id, hash FROM users WHERE username = $1`, [username]);

/**
 * @param {pg.Pool | pg.PoolClient } pool
 * @param {string | number} userId
 * @returns {Promise<pg.QueryResult<import("./index.d.ts").AuthorPages>>}
 */
export const getUserPages = (pool, userId) =>
  query(
    pool,
    `
    WITH author_pages AS (SELECT author_id, page_id
                          FROM revisions
                          WHERE author_id = $1
                          GROUP BY page_id, author_id)
    SELECT ap.author_id, s.slug AS site_slug, p.slug AS post_slug, p.title, s.name AS site_name
    FROM author_pages ap
            JOIN pages p ON p.id = ap.page_id
            JOIN sites s on p.site_id = s.id
    `,
    [userId],
  );

/**
 * @param {pg.Pool | pg.PoolClient } pool
 * @param {number} userId
 * @param {object} props
 * @param {string} props.username | null
 * @param {string} props.email | null
 * @param {string} props.hash | null
 */
export const updateUser = (pool, userId, { username?, email?, hash? }) =>
  one(
    pool,
    `
    UPDATE users
    SET username = coalesce(username, $2),
        email    = coalesce(email, $3),
        hash     = coalesce(hash, $4)
    WHERE id = $1
    `,
    [userId, username, email, hash],
  );
