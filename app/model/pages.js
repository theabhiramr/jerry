import { one, query } from "../db/index.js";

/**
 * @param {import("pg").Pool | import("pg").PoolClient} pool
 */
export const create = (pool, { siteId, title, slug }) =>
  one(
    pool,
    `
    INSERT INTO pages (site_id, title, slug)
    VALUES ($1, $2, $3)
    RETURNING id, site_id, slug, created_at
    `,
    [siteId, title, slug],
  );

/**
 * Creates an article: the page row, its first revision, and the
 * current_revision_id pointer. Call inside a transaction (req.tx) so a
 * failure part-way leaves no page without content.
 * @param {import("pg").PoolClient} client
 * @param {object} article
 * @param {number} article.siteId
 * @param {string} article.title
 * @param {string} article.slug
 * @param {string} article.content
 * @param {number} article.authorId
 * @param {object} [article.meta]
 */
export async function createArticle(
  client,
  { siteId, title, slug, content, authorId, meta = {} },
) {
  const page = await one(
    client,
    `
    INSERT INTO pages (site_id, title, slug, meta)
    VALUES ($1, $2, $3, $4)
    RETURNING id, site_id, title, slug, meta, created_at
    `,
    [siteId, title, slug, meta],
  );
  const revision = await one(
    client,
    `
    INSERT INTO revisions (page_id, author_id, content)
    VALUES ($1, $2, $3)
    RETURNING id
    `,
    [page.id, authorId, content],
  );
  await one(client, "UPDATE pages SET current_revision_id = $1 WHERE id = $2", [
    revision.id,
    page.id,
  ]);
  return { ...page, current_revision_id: revision.id };
}

/**
 * Articles in a wiki, newest first. Excludes soft-deleted articles.
 * @param {import("pg").Pool | import("pg").PoolClient} pool
 * @param {number} siteId
 */
export const listBySite = (pool, siteId) =>
  query(
    pool,
    `
    SELECT id, site_id, title, slug, meta, created_at, updated_at
    FROM pages
    WHERE site_id = $1 AND deleted_at IS NULL
    ORDER BY created_at DESC
    `,
    [siteId],
  );
