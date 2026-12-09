import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";

/**
 * "Create an article" form (converted from public/post.html).
 * @param {object} props
 * @param {import("../components.js").User | null | undefined} props.user
 * @param {{ slug: string, name: string }} props.wiki
 * @param {{ title?: string, content?: string, topic?: string }} [props.values]
 *   refills the form after an error
 * @param {string | null} [props.error]
 * @param {string | null} [props.success]
 */
export const newArticlePage = ({
  user,
  wiki,
  values = {},
  error = null,
  success = null,
}) =>
  layout({
    title: `Create an Article · ${wiki.name}`,
    user,
    body: html`
      <div class="card">
        <h1>Create an Article</h1>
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
          ${field({
            label: "Topic",
            name: "topic",
            value: values.topic,
            placeholder: "Enter the topic",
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

export const articlePage = ({ user, wiki, article }) =>
  layout({
    title: `${article.title} · ${wiki.name}`,
    user,
    body: html`
      <div class="card">
        <h1>${article.title}</h1>
        <p class="subtitle">
          By ${article.author} on
          ${new Date(article.created_at).toLocaleDateString()}
        </p>
        <div class="content">${article.content}</div>
      </div>
    `,
  });
