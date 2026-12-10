import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";

/**
 * Account page.
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {string | null} [props.error]
 */
export const accountPage = ({ user, error = null }) =>
  layout({
    title: "Account",
    user,
    body: html`
      <div class="card">
        <h1>Account</h1>
        <p class="subtitle">Update your account information.</p>

        ${alert(error, "error")}

        <form method="post" action="/account" id="accountForm">
          ${field({
            label: "Username",
            name: "username",
            value: user?.username || "",
            required: true,
          })}
          ${field({
            label: "Email",
            name: "email",
            type: "email",
            value: user?.email || "",
            required: true,
          })}
          ${button("Change Password", { type: "button", onclick: 'window.location.href="/change-password"' })}
          ${button("Delete Account", { type: "button", onclick: 'window.location.href="/delete-account"' })}
          ${button("Update Account")}
        </form>
      </div>
    `,
  });
