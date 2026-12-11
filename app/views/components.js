// Reusable server-rendered UI pieces. Each component is a function that takes
// props and returns SafeHtml from `html`, so they can be nested freely:
//   layout({ title, user, body: html`${field({ label: "Title", name: "title" })}` })

import { html } from "./html.js";

/**
 * @import { UserView } from "../model/index.d.ts"
 */

/**
 * Full page shell: <head>, shared styles, navbar and main content.
 * @param {object} props
 * @param {string} props.title
 * @param {UserView | null | undefined} props.user
 * @param {import("./html.js").SafeHtml} props.body
 */
export const layout = ({ title, user, body }) =>
  html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title} · Jerry</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
          href="https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=Silkscreen:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/css/styles.css" />
        <script
          defer
          src="https://insane.smp.money/script.js"
          data-website-id="e901dc70-0c75-475c-8e66-9c71450d4d58"
        ></script>
        <script
          defer
          src="https://insane.smp.money/recorder.js"
          data-website-id="e901dc70-0c75-475c-8e66-9c71450d4d58"
        ></script>
      </head>
      <body>
        ${navbar(user)}
        <main class="container">${body}</main>
      </body>
    </html>`;

/**
 * Top bar. Shows the logged-in user and a logout button, or login/register links.
 * @param {UserView | null | undefined} user
 */
export const navbar = (user) => html`
  <nav class="navbar">
    <a href="/" class="navbar-logo">Jerry</a>
    <div class="navbar-right">
      ${user
    ? html`<a href="/profile"
                ><span class="navbar-user">${user.username}</span></a
              >
              <form method="post" action="/logout" class="navbar-form">
                <button type="submit" class="navbar-link">Log out</button>
              </form>`
    : html`<a href="/login" class="navbar-link">Log in</a>
              <a href="/register" class="navbar-link">Register</a>`
  }
    </div>
  </nav>
`;

/**
 * @param {string} label
 * @param {object} [props]
 * @param {"submit" | "button" | "reset"} [props.type]
 * @param {"primary" | "secondary" | "danger"} [props.variant]
 * @param {string} [props.href] render a link styled as a button instead
 */
export const button = (
  label,
  { type = "submit", variant = "primary", href = "" } = {},
) =>
  href
    ? html`<a href="${href}" class="btn btn-${variant}">${label}</a>`
    : html`<button type="${type}" class="btn btn-${variant}" onclick="">
        ${label}
      </button>`;

/**
 * Labelled input or textarea. Pass `value` to refill a form after an error.
 * @param {object} props
 * @param {string} props.label
 * @param {string} props.name
 * @param {string} [props.type] input type, or "textarea"
 * @param {string} [props.value]
 * @param {string} [props.placeholder]
 * @param {boolean} [props.required]
 * @param {boolean} [props.readonly] shown and submitted, but not editable
 * @param {string} [props.pattern] regex the browser checks before submitting
 *   (inputs only; `title` is shown as the error message)
 * @param {string} [props.title]
 * @param {string | import("./html.js").SafeHtml} [props.hint] small text under the field
 */
export const field = ({
  label,
  name,
  type = "text",
  value = "",
  placeholder = "",
  required = false,
  readonly = false,
  pattern = "",
  title = "",
  hint = "",
}) => html`
  <label class="field">
    <span class="field-label">${label}</span>
    ${type === "textarea"
    ? html`<textarea
            name="${name}"
            placeholder="${placeholder}"
            ${required && html`required`}
          >
${value}</textarea>`
    : html`<input
            type="${type}"
            name="${name}"
            value="${value}"
            placeholder="${placeholder}"
            ${required && html`required`}
            ${readonly && html`readonly`}
            ${pattern && html`pattern="${pattern}"`}
            ${title && html`title="${title}"`}
          />`
  }
    ${hint && html`<small class="field-hint">${hint}</small>`}
  </label>
`;

export const dropdown = ({
  label,
  name,
  options,
  selectedValue,
  required = false,
}) => {
  return html`
    <label for="${name}">${label}</label>
    <select name="${name}" id="${name}" ${required ? "required" : ""}>
      ${options.map(
    (option) => html`
          <option
            value="${option.value}"
            ?selected=${option.value === selectedValue}
          >
            ${option.label}
          </option>
        `,
  )}
    </select>
  `;
};

/**
 * Error or success banner. Renders nothing when there is no message.
 * @param {string | null | undefined} message
 * @param {"error" | "success"} [kind]
 */
export const alert = (message, kind = "error") =>
  message
    ? html`<p class="alert alert-${kind}" role="alert">${message}</p>`
    : null;
