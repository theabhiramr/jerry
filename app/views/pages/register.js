import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";

/**
 * Register page.
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {string | null} [props.error]
 */
export const registerPage = ({ user, error = null }) =>
  layout({
    title: "Register",
    narrow: true,
    user,
    body: html`
      <div class="card">
        <h1>Register</h1>
        <p class="subtitle">Create a new account.</p>

        ${alert(error, "error")}

        <form method="post" action="/register" id="registerForm">
          ${field({
            label: "Username",
            name: "username",
            placeholder: "Choose a username",
            required: true,
          })}
          ${field({
            label: "Email",
            name: "email",
            type: "email",
            placeholder: "Enter your email address",
            required: true,
          })}
          ${field({
            label: "Password",
            name: "password",
            type: "password",
            placeholder: "Choose a password",
            required: true,
          })}
          ${field({
            label: "Confirm Password",
            name: "confirmPassword",
            type: "password",
            placeholder: "Confirm your password",
            required: true,
          })}
          ${button("Register")}
        </form>
      </div>
    `,
  });
