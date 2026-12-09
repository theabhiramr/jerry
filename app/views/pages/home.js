import { html } from "../html.js";
import { layout, button } from "../components.js";

/**
 * Home page: lists every wiki.
 * @param {object} props
 * @param {import("../components.js").User | null | undefined} props.user
 * @param {{ slug: string, name: string, description: string }[]} props.wikis
 */
export const homePage = ({ user, wikis }) =>
  layout({
    title: "Home",
    user,
    body: html`
      <div class="card">
        <h1>Wikis</h1>
        ${
          wikis.length === 0
            ? html`<p class="subtitle">No wikis yet.</p>`
            : html`<ul class="wiki-list">
                ${wikis.map(
                  (wiki) =>
                    html`<li>
                      <strong>${wiki.name}</strong>
                      ${
                        wiki.description &&
                        html`<span class="subtitle">
                          — ${wiki.description}</span
                        >`
                      }
                      <a href="/${wiki.slug}/new">Create an article</a>
                    </li>`,
                )}
              </ul>`
        }
      </div>
      <div class="button-container">
        ${button("Create a new wiki", { href: "/new-wiki" })}
      </div>
    `,
  });
