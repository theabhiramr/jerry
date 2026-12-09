// <slug-field source="name" target="slug">
//   ...server-rendered name and slug inputs...
//   <code data-slug-preview></code>   (optional: shows the slug as you type)
// </slug-field>
//
// Fills the slug input from the source input as the user types, until the
// user edits the slug themselves. Clearing the slug turns auto-fill back on.
// Light DOM only: the inputs work without JS and the server re-validates.
import { slugify } from "/js/slugify.js";

class SlugField extends HTMLElement {
  connectedCallback() {
    const source = this.querySelector(
      `[name="${this.getAttribute("source")}"]`,
    );
    const target = this.querySelector(
      `[name="${this.getAttribute("target")}"]`,
    );
    const preview = this.querySelector("[data-slug-preview]");
    if (!source || !target || target.readOnly) return;

    const showPreview = () => {
      if (preview) preview.textContent = target.value || slugify(source.value);
    };

    // After a failed submit the server refills both inputs; keep a slug the
    // user had customised rather than overwriting it.
    let touched = target.value !== "" && target.value !== slugify(source.value);

    source.addEventListener("input", () => {
      if (!touched) target.value = slugify(source.value);
      showPreview();
    });
    target.addEventListener("input", () => {
      touched = target.value !== "";
      showPreview();
    });
    showPreview();
  }
}

customElements.define("slug-field", SlugField);
