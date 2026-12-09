import express from "express";

import { authRouter } from "./auth.js";
import { siteRouter } from "./site.js";
import { pageRouter } from "./page.js";

// cookieParser, database and session are applied in app.js so that
// server-rendered pages get req.db and req.user too.
export function apiRouter() {
  const router = express.Router();
  router.use(express.json());

  router.use("/auth", authRouter());
  router.use("/site", siteRouter());
  router.use("/pages", pageRouter());

  return router;
}
