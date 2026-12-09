// Shared by the browser (/js/slugify.js) and the server
// (import from "../../public/js/slugify.js"), so both make the same slugs.

export const MAX_SLUG_LENGTH = 80;

/**
 * "My First Article!" -> "my-first-article"
 * Result only contains a-z, 0-9 and single hyphens, or is "" if the text
 * has no letters or numbers.
 * @param {string} text
 */
export const slugify = (text) =>
  String(text)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents: "café" -> "cafe"
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, ""); // trim after slicing so it can't end in "-"
