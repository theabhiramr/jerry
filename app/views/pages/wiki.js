import { html } from "../html.js";
import { layout, field, button, alert } from "../components.js";
import { SLUG_PATTERN } from "../../wikis.js";

/**
 * Wiki creation page (GET/POST /new-wiki).
 * @param {object} props
 * @param {import("../components.js").User | null | undefined} props.user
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
                <code>/<span data-slug-preview>${values.slug}</span></code>`,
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
