import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";

/**
 * Login page.
 * @param {object} props
 * @param {import("../components.js").User | null | undefined} props.user
 * @param {string | null} [props.error]
 */
export const loginPage = ({ user, error = null }) =>
  layout({
    title: "Login",
    narrow: true,
    user,
    body: html`
      <div class="card">
        <h1>Login</h1>
        <p class="subtitle">Please enter your credentials to log in.</p>

        ${alert(error, "error")}

        <form method="post" action="/login" id="loginForm">
          ${field({
            label: "Username",
            name: "username",
            placeholder: "Enter your username",
            required: true,
          })}
          ${field({
            label: "Password",
            name: "password",
            type: "password",
            placeholder: "Enter your password",
            required: true,
          })}
          ${button("Log In")}
        </form>
      </div>
    `,
  });
