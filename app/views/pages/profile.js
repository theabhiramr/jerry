import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";

/**
 * Account page.
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {string | null} [props.error]
 */
export const editAccountPage = ({ user, error = null }) =>
  layout({
    title: "Account",
    user,
    body: html`
      <div class="card">
        <h1>Account</h1>
        <p class="subtitle">Update your account information.</p>

        ${alert(error, "error")}

        <form method="post" action="/profile" id="accountForm">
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
          ${field({
            label: "New Password",
            name: "password",
            type: "password",
            placeholder: "Enter a new password (optional)",
          })}
          ${field({
            label: "Confirm New Password",
            name: "confirmPassword",
            type: "password",
            placeholder: "Confirm your new password (optional)",
          })}          
          ${button("Update Account")};
        </form>
        <form method="post" action="/delete-account" id="deleteAccountForm">
        <script>
          document.getElementById('accountForm').addEventListener('submit', function (event) {
            const password = document.getElementsByName('password')[0].value;
            const confirmPassword = document.getElementsByName('confirmPassword')[0].value;
            if (password !== confirmPassword) {
              event.preventDefault();
              alert('Passwords do not match!');
            }
          });
        </script>
      </div>`,
  });
