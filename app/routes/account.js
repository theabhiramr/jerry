// Server-rendered account pages: /login now; /register and /logout go here too.
// Mounted in app.js before wikiRouter(), otherwise /login would be read as a wiki.
import express from "express";
import { render } from "../views/html.js";
import { loginPage } from "../views/pages/login.js";
import { registerPage } from "../views/pages/register.js";
import { cookieOptions, verifyLogin } from "../auth.js";
import * as sessions from "../model/sessions.js";
import * as users from "../model/users.js";
import * as auth from "../auth.js";

export function accountRouter() {
  const router = express.Router();

  router.get("/register", (req, res) => {
    if (req.user) return res.redirect(303, "/");
    render(res, registerPage({ user: null }));
  });

  router.post("/register", async (req, res) => {
    const username = String(req.body.username ?? "").trim();
    const email = String(req.body.email ?? "").trim();
    const password = String(req.body.password ?? "");
    const fail = (error) => render(res, loginPage({ user: null, error }), 400);

    if (!username || !email || !password) {
      return fail("Not all fields were filled in.");
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return fail(
        "Username can only contain letters, numbers and underscores.",
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail("Email address is not valid.");
    }

    if (password.length < 8) {
      return fail("Password must be at least 8 characters long.");
    }

    const passwordHash = await auth.hashPassword(password);

    const userId = await users.create(req.db, {
      username,
      email,
      passwordHash,
    });
    if (!userId) {
      return fail("Username already exists.");
    }

    const token = await sessions.create(req.db, userId);
    res.cookie("token", token, cookieOptions).redirect(303, "/");
  });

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

  router.post("/logout", async (req, res) => {
    const { token } = req.cookies;
    if (token) {
      await sessions.remove(req.db, token);
    }
    res.clearCookie("token", cookieOptions).redirect(303, "/");
  });

  return router;
}
