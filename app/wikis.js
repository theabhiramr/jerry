// Wiki rules shared by the page routes (routes/wiki.js) and, later, the API.
import { MAX_SLUG_LENGTH } from "../public/js/slugify.js";

/** Slug format, usable as an HTML `pattern` attribute and on the server. */
export const SLUG_PATTERN = "[a-z0-9]+(-[a-z0-9]+)*";
const SLUG_RE = new RegExp(`^${SLUG_PATTERN}$`);

/**
 * Wiki slugs that would collide with top-level routes or static folders.
 * Add any new top-level route here.
 */
export const RESERVED_WIKI_SLUGS = new Set([
  "new-wiki",
  "login",
  "register",
  "logout",
  "api",
  "css",
  "js",
  "fonts",
  "profile",
]);

/** Article slugs that would collide with /:wiki/<word> routes. */
export const RESERVED_ARTICLE_SLUGS = new Set(["new", "edit", "delete"]);

/**
 * Checks wiki form input. Returns an error message, or null if it's valid.
 * @param {{ slug: string, name: string, description: string }} wiki
 */
export function validateWiki({ slug, name, description }) {
  if (!name) return "Please enter a wiki name.";
  if (name.length > 80) return "Wiki name must be 80 characters or fewer.";
  if (!slug) return "Please enter a slug with at least one letter or number.";
  if (slug.length < 2 || slug.length > MAX_SLUG_LENGTH) {
    return `Slug must be 2–${MAX_SLUG_LENGTH} characters.`;
  }
  if (!SLUG_RE.test(slug)) {
    return "Slug can only contain lowercase letters, numbers and single hyphens, and can't start or end with a hyphen.";
  }
  if (RESERVED_WIKI_SLUGS.has(slug)) {
    return `“${slug}” is reserved. Please choose a different slug.`;
  }
  if (description.length > 500) {
    return "Description must be 500 characters or fewer.";
  }
  return null;
}
