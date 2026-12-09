// Markdown -> HTML for article content, sanitized so article authors can't
// inject scripts into readers' browsers.
import { Marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { raw } from "./views/html.js";

// Own instance so these settings don't change the shared global `marked`.
// gfm: GitHub-style markdown (tables, ~~strikethrough~~, autolinks).
const marked = new Marked({ gfm: true });

const sanitizeOptions = {
  // defaults cover headings, lists, links, code, tables, etc.; add images
  allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    img: ["src", "alt", "title"],
  },
  // no javascript: or data: URLs in links or images
  allowedSchemes: ["http", "https", "mailto"],
};

/**
 * Renders markdown to sanitized HTML, ready to insert into a view.
 * This is the only place `raw` should be used on user-written content.
 * @param {string} markdown
 */
export const renderMarkdown = (markdown) =>
  raw(sanitizeHtml(marked.parse(String(markdown ?? "")), sanitizeOptions));
