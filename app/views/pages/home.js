import { html } from "../html.js";
import { layout, button } from "../components.js";

/**
 * Home page: lists every wiki.
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {{ slug: string, name: string, description: string }[]} props.wikis
 */
export const homePage = ({ user, wikis }) =>
  layout({
    title: "Home",
    user,
    body: html`
      <section class="page-section">
        <h1>Wikis</h1>
        ${
          wikis.length === 0
            ? html`<p class="subtitle">No wikis yet.</p>`
            : html`<ul class="wiki-list">
                ${wikis.map(
                  (wiki) =>
                    html`<li>
                      <a href="/${wiki.slug}" class="wiki-link"
                        ><strong>${wiki.name}</strong></a
                      >
                      ${
                        wiki.description &&
                        html`<span class="subtitle">
                          — ${wiki.description}</span
                        >`
                      }
                    </li>`,
                )}
              </ul>`
        }
      </section>
      <div class="button-container">
        ${button("Create a new wiki", { href: "/new-wiki" })}
      </div>
    `,
  });
