import express from "express";
import { requireLoginPage } from "../middleware/session.js";
import { render } from "../views/html.js";

import * as users from "../model/users.js";
import * as auth from "../auth.js";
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

  router.post("/edit", async (req, res) => {
    console.log(`edit req with ${JSON.stringify(req.body)}`);
    const user = req.user;
    const { username, email, password } = req.body;

    if (!username || !email) {
      return res.status(400).send("Username and email are required.");
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res
        .status(400)
        .send("Username can only contain letters, numbers and underscores.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).send("Email address is not valid.");
    }

    await req.tx(async (client) => {
      if (!password || password.length < 0) {
        await users.updateUser(client, user.id, {
          username,
          email,
          hash: null,
        });
      } else {
        const passwordHash = await auth.hashPassword(password);
        await users.updateUser(client, user.id, {
          username,
          email,
          hash: passwordHash,
        });
      }
    });
    res.redirect(303, "/profile");
  });

  return router;
}
