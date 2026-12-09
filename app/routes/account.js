// Server-rendered account pages: /login now; /register and /logout go here too.
// Mounted in app.js before wikiRouter(), otherwise /login would be read as a wiki.
import express from "express";
import { render } from "../views/html.js";
import { loginPage } from "../views/pages/login.js";
import { cookieOptions, verifyLogin } from "../auth.js";
import * as sessions from "../model/sessions.js";

export function accountRouter() {
  const router = express.Router();

  router.get("/login", (req, res) => {
    if (req.user) return res.redirect(303, "/");
    render(res, loginPage({ user: null }));
  });

  router.post("/login", async (req, res) => {
    const username = String(req.body.username ?? "").trim();
    const password = String(req.body.password ?? "");
    const fail = (error) => render(res, loginPage({ user: null, error }), 400);

    if (!username || !password) {
      return fail("Please enter your username and password.");
    }

    const userId = await verifyLogin(req.db, username, password);
    if (!userId) {
      // same message for unknown user and wrong password
      return fail("Incorrect username or password.");
    }

    const token = await sessions.create(req.db, userId);
    res.cookie("token", token, cookieOptions).redirect(303, "/");
  });

  return router;
}
