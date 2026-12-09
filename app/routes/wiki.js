// Server-rendered wiki pages. Order matters: fixed paths (/new-wiki,
// /:wiki/new) must be registered before the :param routes that would match them.
import express from "express";
import { render } from "../views/html.js";
import { newArticlePage, articlePage } from "../views/pages/article.js";
import { homePage } from "../views/pages/home.js";
import { newWikiPage, wikiPage } from "../views/pages/wiki.js";
import { loadWiki, loadArticle } from "../middleware/site.js";
import { requireLoginPage } from "../middleware/session.js";
import * as sites from "../model/sites.js";
import * as pages from "../model/pages.js";
import { slugify } from "../../public/js/slugify.js";
import { RESERVED_ARTICLE_SLUGS, validateWiki } from "../wikis.js";

const CAN_PUBLISH = new Set(["admin", "editor"]);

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
    const { rows: articles } = await pages.listBySite(req.db, req.wiki.id);

    // what the visitor may do here decides which buttons the page shows;
    // the routes behind those buttons check permissions again themselves
    const membership = req.user
      ? await sites.userSiteRole(req.db, {
          siteId: req.wiki.id,
          userId: req.user.id,
        })
      : null;

    render(
      res,
      wikiPage({
        user: req.user,
        wiki: req.wiki,
        articles,
        canPublish: CAN_PUBLISH.has(membership?.role),
        canEdit: membership?.role === "admin",
      }),
    );
  });

  router.get("/:wiki/new", loadWiki, (req, res) => {
    render(
      res,
      newArticlePage({
        user: req.user,
        wiki: req.wiki,
        error: req.user ? null : "Log in to publish an article.",
        success: req.query.created
          ? "Your article was successfully created!"
          : null,
      }),
    );
  });

  router.post("/:wiki/new", loadWiki, async (req, res) => {
    const values = {
      title: String(req.body.title ?? "").trim(),
      content: String(req.body.content ?? "").trim(),
      topic: String(req.body.topic ?? "").trim(),
    };
    const fail = (status, error) =>
      render(
        res,
        newArticlePage({ user: req.user, wiki: req.wiki, values, error }),
        status,
      );

    if (!req.user) {
      return fail(401, "You need to be logged in to publish an article.");
    }

    const membership = await sites.userSiteRole(req.db, {
      siteId: req.wiki.id,
      userId: req.user.id,
    });
    if (!CAN_PUBLISH.has(membership?.role)) {
      return fail(403, "You don't have permission to publish in this wiki.");
    }

    if (!values.title || !values.content || !values.topic) {
      return fail(400, "Please fill in all fields.");
    }

    const slug = slugify(values.title);
    if (!slug || RESERVED_ARTICLE_SLUGS.has(slug)) {
      return fail(400, "Please choose a different title.");
    }

    try {
      await req.tx((client) =>
        pages.createArticle(client, {
          siteId: req.wiki.id,
          title: values.title,
          slug,
          content: values.content,
          authorId: req.user.id,
          meta: { topic: values.topic },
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
    res.redirect(303, `/${req.wiki.slug}/${slug}`);
  });

  // Must come after the /:wiki/new routes, or "new" would be read as an
  // article slug.
  router.get("/:wiki/:slug", loadWiki, loadArticle, async (req, res) => {
    // only decides whether Edit/Delete show; their routes check again
    const membership = req.user
      ? await sites.userSiteRole(req.db, {
          siteId: req.wiki.id,
          userId: req.user.id,
        })
      : null;

    render(
      res,
      articlePage({
        user: req.user,
        wiki: req.wiki,
        article: req.article,
        canEdit: CAN_PUBLISH.has(membership?.role),
      }),
    );
  });

  router.get("/:wiki/:slug/edit", loadWiki, loadArticle, async (req, res) => {
    if (!req.user) {
      return res.redirect(303, `/${req.wiki.slug}/${req.article.slug}`);
    }

    const membership = await sites.userSiteRole(req.db, {
      siteId: req.wiki.id,
      userId: req.user.id,
    });
    if (!CAN_PUBLISH.has(membership?.role)) {
      return res.redirect(303, `/${req.wiki.slug}/${req.article.slug}`);
    }

    render(
      res,
      newArticlePage({
        user: req.user,
        wiki: req.wiki,
        values: {
          title: req.article.title,
          content: req.article.content,
          topic: req.article.meta?.topic ?? "",
        },
        error: null,
        success: null,
      }),
    );
  });

  router.post("/:wiki/:slug/edit", loadWiki, loadArticle, async (req, res) => {
    if (!req.user) {
      return res.redirect(303, `/${req.wiki.slug}/${req.article.slug}`);
    }

    const membership = await sites.userSiteRole(req.db, {
      siteId: req.wiki.id,
      userId: req.user.id,
    });
    if (!CAN_PUBLISH.has(membership?.role)) {
      return res.redirect(303, `/${req.wiki.slug}/${req.article.slug}`);
    }

    const values = {
      title: String(req.body.title ?? "").trim(),
      content: String(req.body.content ?? "").trim(),
      topic: String(req.body.topic ?? "").trim(),
    };
    const fail = (status, error) =>
      render(
        res,
        newArticlePage({ user: req.user, wiki: req.wiki, values, error }),
        status,
      );

    if (!values.title || !values.content || !values.topic) {
      return fail(400, "Please fill in all fields.");
    }

    const slug = slugify(values.title);
    if (!slug || RESERVED_ARTICLE_SLUGS.has(slug)) {
      return fail(400, "Please choose a different title.");
    }
  return router;
}
