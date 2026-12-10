import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";
import { SLUG_PATTERN } from "../../wikis.js";

/**
 * Wiki creation page (GET/POST /new-wiki).
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {{ name?: string, slug?: string, description?: string }} [props.values]
 *   refills the form after an error
 * @param {string | null} [props.error]
 */
export const newWikiPage = ({ user, values = {}, error = null }) =>
  layout({
    title: "Create a Wiki",
    user,
    body: html`
      <div class="card">
        <h1>Create a Wiki</h1>
        <p class="subtitle">Start your own wiki community.</p>

        ${alert(error)}

        <form method="post" action="/new-wiki" id="wikiForm">
          <slug-field source="name" target="slug">
            ${field({
              label: "Wiki Name",
              name: "name",
              value: values.name,
              placeholder: "Enter your wiki name",
              required: true,
            })}
            ${field({
              label: "Wiki Slug",
              name: "slug",
              value: values.slug,
              placeholder: "Filled in from the name, or type your own",
              pattern: SLUG_PATTERN,
              title:
                "Lowercase letters, numbers and single hyphens, e.g. my-wiki",
              hint: html`Your wiki's URL:
                <code
                  >jerry.techserv.dev/<span data-slug-preview
                    >${values.slug}</span
                  ></code
                >`,
            })}
          </slug-field>
          ${field({
            label: "Wiki Description",
            name: "description",
            type: "textarea",
            value: values.description,
            placeholder: "Enter a brief description of your wiki (optional)",
          })}
          ${button("Create Wiki")}
        </form>
      </div>
      <script type="module" src="/js/elements/slug-field.js"></script>
    `,
  });

/**
 * A wiki's home page (GET /:wiki): its details and list of articles.
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {{ slug: string, name: string, description: string }} props.wiki
 * @param {import("../../model/index.d.ts").ArticleSummary[]} props.articles
 *   from pages.listBySite
 * @param {boolean} [props.canPublish] admin or editor: show "Create a new article"
 * @param {boolean} [props.canEdit] admin: show edit and delete controls
 * @param {string | null} [props.error]
 */
export const wikiPage = ({
  user,
  wiki,
  articles,
  canPublish = false,
  canEdit = false,
  error = null,
}) =>
  layout({
    title: wiki.name,
    user,
    body: html`
      <header class="page-header">
        <h1>${wiki.name}</h1>
        <p class="subtitle">
          Last updated by ${wiki.last_updated_by} on
          ${new Date(wiki.last_updated_at).toLocaleDateString()}
        </p>
        ${wiki.description && html`<p class="subtitle">${wiki.description}</p>`}
        ${
          canEdit &&
          button("Edit Wiki", {
            href: `/${wiki.slug}/edit`,
            variant: "secondary",
          })
        }
      </header>

      <section class="page-section">
        <h2>Articles</h2>
        ${alert(error)}
        ${
          articles.length === 0
            ? html`<p class="subtitle">No articles yet.</p>`
            : html`<ul class="article-list">
                ${articles.map(
                  (article) =>
                    html`<li>
                      <a href="/${wiki.slug}/${article.slug}"
                        >${article.title}</a
                      >
                    </li>`,
                )}
              </ul>`
        }
        ${
          canPublish &&
          button("Create a new article", { href: `/${wiki.slug}/new` })
        }
      </section>

      ${
        canEdit &&
        html`<div class="card">
          <h2>Delete Wiki</h2>
          <p class="subtitle">
            Deleting a wiki is permanent and cannot be undone. All articles will
            be lost.
          </p>
          <form
            method="post"
            action="/${wiki.slug}/delete"
            id="deleteWikiForm"
            onsubmit="return confirm('Delete this wiki and all its articles? This cannot be undone.')"
          >
            ${button("Delete Wiki", { variant: "danger" })}
          </form>
        </div>`
      }
    `,
  });

const editWikiPage = ({ user, wiki, values = {}, error = null }) =>
  layout({
    title: `Edit Wiki · ${wiki.name}`,
    user,
    body: html`
      <div class="card">
        <h1>Edit Wiki</h1>
        <p class="subtitle">Make changes to your wiki.</p>

        ${alert(error)}

        <form method="post" action="/${wiki.slug}/edit" id="wikiForm">
          ${field({
            label: "Wiki Name",
            name: "name",
            value: values.name ?? wiki.name,
            placeholder: "Enter your wiki name",
            required: true,
          })}
          ${field({
            label: "Wiki Slug",
            name: "slug",
            value: wiki.slug,
            readonly: true,
            hint: html`Your wiki is at
              <strong>jerry.techserv.dev/${wiki.slug}</strong>. The URL can't be
              changed after the wiki is created.`,
          })}
          ${field({
            label: "Wiki Description",
            name: "description",
            type: "textarea",
            value: values.description ?? wiki.description,
            placeholder: "Enter a brief description of your wiki (optional)",
          })}
          ${button("Save Changes")}
        </form>
      </div>
    `,
  });

export { editWikiPage };
