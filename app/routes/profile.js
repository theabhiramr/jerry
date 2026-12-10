import express from "express";
import { requireLoginPage } from "../middleware/session.js";
import { render } from "../views/html.js";

import * as users from "../model/users.js";
import { editProfilePage, profilePage } from "../views/pages/profile.js";

export function profileRouter() {
  const router = express.Router();
  router.use(requireLoginPage);

  router.get("/", async (req, res) => {
    // get current user profile info. if profile is public (assume private)
    // get current user posts and group by wiki. and hyperlink to them (generate url)
    // render
    //
    const userPages = await users.getUserPages(req.db, req.user.id);
    /** @type {Object.<string, { slug: string, name: string, description: string, articles: {slug: string, title: string}[] }>} */
    const wikis = {};
    for (const page of userPages.rows) {
      wikis[page.site_slug] ??= {
        slug: page.site_slug,
        name: page.site_name,
        description: "",
        articles: [],
      };

      wikis[page.site_slug].articles.push({
        slug: page.post_slug,
        title: page.title,
      });
    }

    render(
      res,
      profilePage({
        user: req.user,
        wikis: Object.values(wikis),
      }),
    );
  });

  router.get("/edit", async (req, res) => {
    render(res, editProfilePage({ user: req.user }));
  });

  // POST /profile
  // Updates profile
  router.post("/", async (req, res) => {
    const user = req.user;
  });

  router.delete("/", async (req, res) => {});

  return router;
}
