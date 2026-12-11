import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";
import { renderMarkdown } from "../../markdown.js";

/**
 * "Create an article" form (converted from public/post.html).
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {{ slug: string, name: string }} props.wiki
 * @param {{ title?: string, content?: string, topics?: string[] }} [props.values]
 *   refills the form after an error
 * @param {string | null} [props.error]
 * @param {string | null} [props.success]
 */

function dropdown(label, name, options, selectedValue, required = false) {
  return html`
    <label for="${name}">${label}</label>
    <select name="${name}" id="${name}" ${required ? "required" : ""}>
      ${options.map(
        (option) => html`
          <option value="${option.value}" ?selected=${option.value === selectedValue}>
            ${option.label}
          </option>
        `,
      )}
    </select>
  `;
}

export const newArticlePage = ({
  user,
  wiki,
<<<<<<< HEAD
  values = {title: "", content: "", topic: "" },
=======
  values = { title: "", content: "", topics: [] },
>>>>>>> f95f0af (fix: fixed selector errors)
  error = null,
  success = null,
}) =>
  layout({
    title: `Create an Article · ${wiki.name}`,
    user,
    body: html`
      <div class="card">
        <h1>Create an Article</h1>
        <select name="flairs" id="flairs" multiple> Topics
          <option value="Location">Location</option>
          <option value="Weapon">Weapon</option>
          <option value="Race">Race</option>
          <option value="Government">Government</option>
          <option value="Faction">Faction</option>
          <option value="Item">Item</option>
          <option value="Monster">Monster</option>
          <option value="Spell">Spell</option>
          <option value="Other">Other</option>
        </select>
        <p class="subtitle">Share your thoughts with the community.</p>

        <form method="post" action="/${wiki.slug}/new" id="articleForm">
          ${field({
            label: "Article Title",
            name: "title",
            value: values.title,
            placeholder: "Enter your article title",
            required: true,
          })}
          ${field({
            label: "Article Content",
            name: "content",
            type: "textarea",
            value: values.content,
            placeholder: "Write your article here...",
            required: true,
          })}
          ${dropdown({
            label: "Topic",
            name: "topic",
            options: [
              { value: "", label: "Select a topic" },
              { value: "Location", label: "Location" },
              { value: "Weapon", label: "Weapon" },
              { value: "Race", label: "Race" },
              { value: "Government", label: "Government" },
              { value: "Faction", label: "Faction" },
              { value: "Item", label: "Item" },
              { value: "Monster", label: "Monster" },
              { value: "Spell", label: "Spell" },
              { value: "Other", label: "Other" },
            ],
            selectedValue: values.topics || "",
            required: true,
          })}
          ${field({
            label: "Site",
            name: "site",
            value: wiki.slug,
            readonly: true,
          })}
          ${button("Publish Article")}
        </form>

        ${alert(error, "error")} ${alert(success, "success")}
      </div>

      <script>
        // Same behaviour as post.html: disable the button while submitting.
        document
          .getElementById("articleForm")
          .addEventListener("submit", (event) => {
            const button = event.target.querySelector('button[type="submit"]');
            button.disabled = true;
            button.textContent = "Publishing...";
          });
      </script>
    `,
  });

/** Same format for every reader, whatever the server's locale. */
const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", { dateStyle: "medium" });

const formatTime = (date) =>
  new Date(date).toLocaleTimeString("en-US", { timeStyle: "short" });

/**
 * Article page (GET /:wiki/:slug).
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {{ slug: string, name: string }} props.wiki
 * @param {import("../../model/index.d.ts").Article} props.article
 *   from pages.findBySlug (req.article)
 * @param {boolean} [props.canEdit] admin or editor of the wiki: show Edit/Delete
 */
export const articlePage = ({ user, wiki, article, canEdit = false }) =>
  layout({
    title: `${article.title} · ${wiki.name}`,
    user,
    body: html`
      <article class="article">
        <header class="page-header">
          <a href="/${wiki.slug}" class="back-link">← Back to ${wiki.name}</a>
          <h1>${article.title}</h1>
          <p class="subtitle">
            Last edited by ${article.author ?? "[Deleted]"} on
            ${formatDate(article.revised_at)} at
            ${formatTime(article.revised_at)}.
          </p>
          ${
            article.meta?.topic &&
            html`<span class="topic">Topic: ${article.meta.topic}</span>`
          }
          ${
            canEdit &&
            button("Edit", {
              href: `/${wiki.slug}/${article.slug}/edit`,
              variant: "secondary",
            })
          }
        </header>
        <div class="content">${renderMarkdown(article.content)}</div>
      </article>

      ${
        canEdit &&
        html`<div class="card">
          <h2>Delete Article</h2>
          <p class="subtitle">
            Deleting an article is permanent and cannot be undone.
          </p>
          <form
            method="post"
            action="/${wiki.slug}/${article.slug}/delete"
            onsubmit="return confirm('Delete this article? This cannot be undone.')"
          >
            ${button("Delete Article", { variant: "danger" })}
          </form>
        </div>`
      }
    `,
  });

/**
 * Edit-article form (GET/POST /:wiki/:slug/edit).
 * @param {object} props
 * @param {import("../../model/index.d.ts").User | null | undefined} props.user
 * @param {{ slug: string, name: string }} props.wiki
 * @param {Pick<import("../../model/index.d.ts").Article, "slug" | "title" | "content" | "meta">} props.article
 *   req.article, or after a failed save the submitted values, e.g.
 *   { ...req.article, title, content, meta: { topic } }
 * @param {string | null} [props.error]
 */
export const editArticlePage = ({ user, wiki, article, error = null }) =>
  layout({
    title: `Edit Article · ${article.title} · ${wiki.name}`,
    user,
    body: html`
      <div class="card">
        <h1>Edit Article</h1>
        <p class="subtitle">Make changes to your article.</p>
        <select name="flairs" id="flairs" multiple> Change topic
          <option value="Location">Location</option>
          <option value="Weapon">Weapon</option>
          <option value="Race">Race</option>
          <option value="Government">Government</option>
          <option value="Item">Item</option>
          <option value="Monster">Monster</option>
          <option value="Spell">Spell</option>
          <option value="Other">Other</option>
        </select>

        <form
          method="post"
          action="/${wiki.slug}/${article.slug}/edit"
          id="editArticleForm"
        >
          ${field({
            label: "Article Title",
            name: "title",
            value: article.title,
            placeholder: "Enter your article title",
            required: true,
          })}
          ${field({
            label: "Article Content",
            name: "content",
            type: "textarea",
            value: article.content,
            placeholder: "Write your article here...",
            required: true,
          })}
          ${dropdown({
            label: "Topic",
            name: "topics",
            options: [
              { value: "", label: "Select a topic" },
              { value: "Location", label: "Location" },
              { value: "Weapon", label: "Weapon" },
              { value: "Race", label: "Race" },
              { value: "Government", label: "Government" },
              { value: "Faction", label: "Faction" },
              { value: "Item", label: "Item" },
              { value: "Monster", label: "Monster" },
              { value: "Spell", label: "Spell" },
              { value: "Other", label: "Other" },
            ],
            selectedValue: values.topics || "",
            required: true,
          })}
          ${button("Update Article")}
        </form>

        ${alert(error, "error")}
      </div>

      <script>
        // Same behaviour as post.html: disable the button while submitting.
        document
          .getElementById("editArticleForm")
          .addEventListener("submit", (event) => {
            const button = event.target.querySelector('button[type="submit"]');
            button.disabled = true;
            button.textContent = "Updating...";
          });
      </script>
    `,
  });
