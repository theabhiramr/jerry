// Server-rendered wiki pages. Order matters: fixed paths (/new-wiki,
// /:wiki/new) must be registered before the :param routes that would match them.
import express from "express";
import { render } from "../views/html.js";
import {
  newArticlePage,
  articlePage,
  editArticlePage,
} from "../views/pages/article.js";
import { homePage } from "../views/pages/home.js";
import { newWikiPage, wikiPage, editWikiPage } from "../views/pages/wiki.js";
import { loadWiki, loadArticle } from "../middleware/site.js";
import { requireLoginPage } from "../middleware/session.js";
import * as sites from "../model/sites.js";
import * as pages from "../model/pages.js";
import { slugify } from "../../public/js/slugify.js";
import { RESERVED_ARTICLE_SLUGS, validateWiki } from "../wikis.js";

const CAN_PUBLISH = new Set(["admin", "editor"]);

/**
 * Form field -> trimmed, non-empty topics. urlencoded bodies send one value
 * as a string and several as an array, so normalise both.
 * @param {unknown} raw
 * @returns {string[]}
 */
const parseTopics = (raw) =>
  [raw ?? []]
    .flat()
    .map((s) => String(s).trim())
    .filter(Boolean);

export function wikiRouter() {
  const router = express.Router();

  router.get("/", async (req, res) => {
    const { rows: wikis } = await sites.selectAll(req.db);
    render(res, homePage({ user: req.user, wikis }));
  });

  // Must be registered before the /:wiki routes, or "new-wiki" would be read
  // as a wiki slug. "new-wiki" is also in RESERVED_WIKI_SLUGS.
  router.get("/new-wiki", requireLoginPage, (req, res) => {
    render(res, newWikiPage({ user: req.user }));
  });

  router.post("/new-wiki", requireLoginPage, async (req, res) => {
    const name = String(req.body.name ?? "").trim();
    const description = String(req.body.description ?? "").trim();
    // empty slug (e.g. JS off, or left blank) falls back to the name
    const slug = String(req.body.slug ?? "").trim() || slugify(name);
    const values = { name, slug, description };
    const fail = (status, error) =>
      render(res, newWikiPage({ user: req.user, values, error }), status);

    const error = validateWiki(values);
    if (error) return fail(400, error);

    try {
      // createWiki also makes the creator an admin; sites.create alone doesn't
      await req.tx((client) =>
        sites.createWiki(client, {
          slug,
          name,
          description,
          ownerId: req.user.id,
        }),
      );
    } catch (err) {
      if (err.code === "23505") {
        // unique violation on sites.slug
        return fail(409, "That slug is already taken. Please choose another.");
      }
      throw err;
    }

    res.redirect(303, `/${slug}`);
  });

  router.get("/:wiki", loadWiki, async (req, res) => {
    const { wiki } = req;
    if (!wiki) throw new Error("loadWiki didn't run");
    const { rows: articles } = await pages.listBySite(req.db, wiki.id);

    // what the visitor may do here decides which buttons the page shows;
    // the routes behind those buttons check permissions again themselves
    const membership = req.user
      ? await sites.userSiteRole(req.db, {
          siteId: wiki.id,
          userId: req.user.id,
        })
      : null;

    render(
      res,
      wikiPage({
        user: req.user,
        wiki,
        articles,
        canPublish: CAN_PUBLISH.has(membership?.role),
        canEdit: membership?.role === "admin",
      }),
    );
  });

  router.get("/:wiki/new", loadWiki, (req, res) => {
    const { wiki } = req;
    if (!wiki) throw new Error("loadWiki didn't run");
    render(
      res,
      newArticlePage({
        user: req.user,
        wiki,
        error: req.user ? null : "Log in to publish an article.",
        success: req.query.created
          ? "Your article was successfully created!"
          : null,
      }),
    );
  });

  router.post("/:wiki/new", loadWiki, async (req, res) => {
    const { wiki } = req;
    if (!wiki) throw new Error("loadWiki didn't run");
    const values = {
      title: String(req.body.title ?? "").trim(),
      content: String(req.body.content ?? "").trim(),
      topics: parseTopics(req.body.topics),
    };
    const fail = (status, error) =>
      render(
        res,
        newArticlePage({ user: req.user, wiki, values, error }),
        status,
      );

    if (!req.user) {
      return fail(401, "You need to be logged in to publish an article.");
    }

    const membership = await sites.userSiteRole(req.db, {
      siteId: wiki.id,
      userId: req.user.id,
    });
    if (!CAN_PUBLISH.has(membership?.role)) {
      return fail(403, "You don't have permission to publish in this wiki.");
    }

    if (!values.title || !values.content) {
      return fail(400, "Please fill in all fields.");
    }

    const slug = slugify(values.title);
    if (!slug || RESERVED_ARTICLE_SLUGS.has(slug)) {
      return fail(400, "Please choose a different title.");
    }

    try {
      await req.tx(
        async (client) =>
          await pages.createArticle(client, {
            siteId: wiki.id,
            title: values.title,
            slug,
            content: values.content,
            authorId: req.user.id,
            meta: { topics: values.topics },
          }),
      );
    } catch (err) {
      if (err.code === "23505") {
        // unique (site_id, slug) violated
        return fail(409, "An article with that title already exists here.");
      }
      throw err;
    }

    // Redirect after POST so refreshing doesn't resubmit.
    res.redirect(303, `/${wiki.slug}/${slug}`);
  });

  router.get("/:wiki/edit", requireLoginPage, loadWiki, async (req, res) => {
    const { wiki } = req;
    if (!wiki) throw new Error("loadWiki didn't run");

    const membership = await sites.userSiteRole(req.db, {
      siteId: wiki.id,
      userId: req.user.id,
    });
    if (membership?.role !== "admin") {
      return render(
        res,
        wikiPage({
          user: req.user,
          wiki,
          articles: [],
          canPublish: false,
          canEdit: false,
          error: "You don't have permission to edit this wiki.",
        }),
        403,
      );
    }

    render(res, editWikiPage({ user: req.user, wiki }));
  });

  router.post("/:wiki/edit", requireLoginPage, loadWiki, async (req, res) => {
    const { wiki } = req;
    if (!wiki) throw new Error("loadWiki didn't run");

    const membership = await sites.userSiteRole(req.db, {
      siteId: wiki.id,
      userId: req.user.id,
    });
    if (membership?.role !== "admin") {
      return render(
        res,
        wikiPage({
          user: req.user,
          wiki,
          articles: [],
          canPublish: false,
          canEdit: false,
          error: "You don't have permission to edit this wiki.",
        }),
        403,
      );
    }

    const name = String(req.body.name ?? "").trim();
    const slug = String(req.body.slug ?? "").trim() || slugify(name);
    const description = String(req.body.description ?? "").trim();
    const values = { name, slug, description };
    const error = validateWiki(values);
    if (error) {
      return render(
        res,
        editWikiPage({ user: req.user, wiki: { ...wiki, ...values }, error }),
        400,
      );
    }

    await req.tx((client) =>
      sites.update(client, {
        siteId: wiki.id,
        name,
        description,
      }),
    );

    res.redirect(303, `/${wiki.slug}`);
  });

  // Must come after the /:wiki/new routes, or "new" would be read as an
  // article slug.
  router.get("/:wiki/:slug", loadWiki, loadArticle, async (req, res) => {
    // loadWiki/loadArticle always set these (or respond 404), but the types
    // say "| null | undefined", so narrow them for articlePage
    const { wiki, article } = req;
    if (!wiki || !article) throw new Error("loadWiki/loadArticle didn't run");

    // only decides whether Edit/Delete show; their routes check again
    const membership = req.user
      ? await sites.userSiteRole(req.db, {
          siteId: wiki.id,
          userId: req.user.id,
        })
      : null;

    render(
      res,
      articlePage({
        user: req.user,
        wiki,
        article,
        canEdit: CAN_PUBLISH.has(membership?.role),
      }),
    );
  });

  // Edit article. Login is required; only admins and editors may edit.
  // The slug never changes on edit: it's the article's URL, and changing it
  // would break every existing link.
  const canEditArticle = async (req) => {
    const membership = await sites.userSiteRole(req.db, {
      siteId: req.wiki.id,
      userId: req.user.id,
    });
    return CAN_PUBLISH.has(membership?.role);
  };

  router.get(
    "/:wiki/:slug/edit",
    requireLoginPage,
    loadWiki,
    loadArticle,
    async (req, res) => {
      // loadWiki/loadArticle always set these (or respond 404), but the types
      // say "| null | undefined", so narrow them for editArticlePage
      const { wiki, article } = req;
      if (!wiki || !article) throw new Error("loadWiki/loadArticle didn't run");

      if (!(await canEditArticle(req))) {
        return render(
          res,
          editArticlePage({
            user: req.user,
            wiki,
            article,
            error: "You don't have permission to edit articles in this wiki.",
          }),
          403,
        );
      }
      render(res, editArticlePage({ user: req.user, wiki, article }));
    },
  );

  router.post(
    "/:wiki/:slug/edit",
    requireLoginPage,
    loadWiki,
    loadArticle,
    async (req, res) => {
      // see GET /:wiki/:slug: narrow the types loadWiki/loadArticle guarantee
      const { wiki, article } = req;
      if (!wiki || !article) throw new Error("loadWiki/loadArticle didn't run");

      const title = String(req.body.title ?? "").trim();
      const content = String(req.body.content ?? "").trim();
      const topics = parseTopics(req.body.topics);

      // re-show what the user typed, not the saved version
      const fail = (status, error) =>
        render(
          res,
          editArticlePage({
            user: req.user,
            wiki,
            article: { ...article, title, content, meta: { topics } },
            error,
          }),
          status,
        );

      if (!(await canEditArticle(req))) {
        return fail(
          403,
          "You don't have permission to edit articles in this wiki.",
        );
      }
      if (!title || !content || !topics.length) {
        return fail(400, "Please fill in all fields.");
      }

      await req.tx((client) =>
        pages.updateArticle(client, {
          pageId: article.id,
          title,
          content,
          authorId: req.user.id,
          meta: { ...article.meta, topics },
        }),
      );

      res.redirect(303, `/${wiki.slug}/${article.slug}`);
    },
  );

  router.post(
    "/:wiki/:slug/delete",
    requireLoginPage,
    loadWiki,
    loadArticle,
    async (req, res) => {
      const { wiki, article } = req;
      if (!wiki || !article) throw new Error("loadWiki/loadArticle didn't run");

      if (!(await canEditArticle(req))) {
        return render(
          res,
          editArticlePage({
            user: req.user,
            wiki,
            article,
            error: "You don't have permission to delete articles in this wiki.",
          }),
          403,
        );
      }

      await req.tx((client) =>
        pages.deleteArticle(client, { pageId: article.id }),
      );

      res.redirect(303, `/${wiki.slug}`);
    },
  );

  return router;
}
