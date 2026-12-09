// I am thinking of a middleware here incase we decide we want to support subdomain based pathing
import * as sites from "../model/sites.js";
import * as pages from "../model/pages.js";
import { html, render } from "../views/html.js";
import { layout } from "../views/components.js";

/**
 * @type {import("express").RequestHandler}
 */
export const site = async (req, _res, next) => {
  // get current site. extract from request body likely no matter if we do subdomains or path based routing.
  const { siteId } = req.body ?? {};
  // for now I am just going to leave site information like name, slug, description, etc readable here. maybe in the future we don't want to pull all the data pre-auth
  req.site = siteId ? await sites.selectSiteById(req.db, siteId) : null;
  next();
  return;
};

/**
 * For page routes with a :wiki param: loads the wiki into req.wiki,
 * or renders a 404 page if there is no wiki with that slug.
 * @type {import("express").RequestHandler}
 */
export const loadWiki = async (req, res, next) => {
  req.wiki = await sites.selectSiteBySlug(req.db, req.params.wiki);
  if (!req.wiki) {
    render(
      res,
      layout({
        title: "Not found",
        user: req.user,
        body: html`<header class="page-header">
          <h1>Wiki not found</h1>
          <p class="subtitle">There is no wiki called “${req.params.wiki}”.</p>
        </header>`,
      }),
      404,
    );
    return;
  }
  next();
};

/**
 * For page routes with :wiki and :slug params, after loadWiki: loads the
 * article into req.article, or renders a 404 page if it doesn't exist.
 * @type {import("express").RequestHandler}
 */
export const loadArticle = async (req, res, next) => {
  req.article = await pages.findBySlug(req.db, {
    siteId: req.wiki.id,
    slug: req.params.slug,
  });
  if (!req.article) {
    render(
      res,
      layout({
        title: "Not found",
        user: req.user,
        body: html`<header class="page-header">
          <h1>Article not found</h1>
          <p class="subtitle">
            There is no article called “${req.params.slug}” in
            <a href="/${req.wiki.slug}">${req.wiki.name}</a>.
          </p>
        </header>`,
      }),
      404,
    );
    return;
  }
  next();
};
