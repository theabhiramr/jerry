import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";

const renderWikis = (wikis) => {
  if (wikis.length === 0) {
    return html`<p class="subtitle">No wikis yet.</p>`;
  }

  return html`<ul class="wiki-list">
    ${wikis.map(
      (wiki) =>
        html`<li>
          <a href="/${wiki.slug}" class="wiki-link"
            ><strong>${wiki.name}</strong></a
          >
          ${
            wiki.description &&
            html`<span class="subtitle">— ${wiki.description}</span>`
          }
          ${
            wiki.articles.length > 0 && renderArticles(wiki.articles, wiki.slug)
          }
        </li>`,
    )}
  </ul>`;
};

const renderArticles = (articles, wikiSlug) => {
  return html`<ul class="article-list">
    ${articles.map(
      (article) =>
        html`<li>
          <a href="/${wikiSlug}/${article.slug}">${article.title}</a>
        </li>`,
    )}
  </ul>`;
};
/**
 * View public profile page.
 * @param {object} props
 * @param {import("../../model/index.d.ts").UserView | null | undefined} props.user
 * @param {import("../../model/index.d.ts").UserView} props.profileUser
 * @param {{ slug: string, name: string, description: string, articles: {slug: string, title: string}[] }[] } props.wikis
 */
export const profilePage = ({ user, profileUser, wikis }) =>
  layout({
    title: `Profile of ${profileUser.username}`,
    user,
    body: html`
      <div class="card">
        <h1>Profile of ${profileUser.username}</h1>
        <p class="subtitle">Email: ${profileUser.email}</p>
        <p class="subtitle">
          Joined: ${new Date(profileUser.created_at).toLocaleDateString()}
        </p>
        <h2>Wikis</h2>
        ${
          wikis.length === 0
            ? html`<p class="subtitle">No wikis yet.</p>`
            : renderWikis(wikis)
        }
      </div>
    `,
  });
/**
 * Account page.
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {string | null} [props.error]
 */
export const editProfilePage = ({ user, error = null }) =>
  layout({
    title: "Edit Profile",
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
