// Tiny server-side templating: `html` tagged templates that escape every
// interpolated value unless it is already trusted HTML.

/** Marks a string as trusted HTML so `html` inserts it without escaping. */
export class SafeHtml {
  /** @param {string} value */
  constructor(value) {
    this.value = value;
  }

  toString() {
    return this.value;
  }
}

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** @param {string} str */
export const escapeHtml = (str) => str.replace(/[&<>"']/g, (c) => ESCAPES[c]);

/**
 * Turns one interpolated value into HTML.
 * - null, undefined, false: nothing (so `${cond && html`...`}` works)
 * - arrays: each item rendered and joined (so `${items.map(...)}` works)
 * - SafeHtml (output of `html` or `raw`): inserted as-is
 * - anything else: converted to a string and escaped
 * @param {unknown} value
 * @returns {string}
 */
function renderValue(value) {
  if (value == null || value === false) return "";
  if (Array.isArray(value)) return value.map(renderValue).join("");
  if (value instanceof SafeHtml) return value.value;
  return escapeHtml(String(value));
}

/**
 * @param {TemplateStringsArray} strings
 * @param {...unknown} values
 * @returns {SafeHtml}
 */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) {
    out += renderValue(values[i]) + strings[i + 1];
  }
  return new SafeHtml(out);
}

/**
 * Inserts a string without escaping. Only use on HTML you trust, e.g.
 * markdown output that has already been sanitized.
 * @param {string} str
 */
export const raw = (str) => new SafeHtml(str);

/**
 * Sends rendered HTML as the response.
 * @param {import("express").Response} res
 * @param {SafeHtml} page
 * @param {number} [status]
 */
export const render = (res, page, status = 200) =>
  res.status(status).type("html").send(page.value);
