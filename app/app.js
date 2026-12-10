import express from "express";
// import { createRequire } from "module";
// import fs from "fs";
import path from "path";
import cookieParser from "cookie-parser";
import { database } from "./middleware/db.js";
import { session } from "./middleware/session.js";
import { apiRouter } from "./routes/api.js";
import { wikiRouter } from "./routes/wiki.js";
import { accountRouter } from "./routes/account.js";
import { profileRouter } from "./routes/profile.js";

// const require = createRequire(import.meta.url);
const publicDir = path.join(import.meta.dirname, "..", "public");
//
// const dependencies = {
//   marked: "marked.esm.js",
//   dedent: "dedent.mjs",
// };

export function createApp({ pool }) {
  const app = express();

  // const importMap = { imports: {} };
  // for (const [name, file] of Object.entries(dependencies)) {
  //   const dir = path.dirname(require.resolve(name));
  //   if (!fs.existsSync(path.join(dir, file))) {
  //     throw new Error(`vendor ${name}: ${file} not found in ${dir}`);
  //   }
  //   app.use(`/vendor/${name}`, express.static(dir));
  //   importMap.imports[name] = `/vendor/${name}/${file}`;
  // }
  // const importMapTag = `<script type="importmap">${JSON.stringify(importMap)}</script>`;
  //
  // static files come first so they skip the DB and session lookup
  app.use(express.static(publicDir, { index: false, extensions: ["html"] }));

  // shared by the JSON API and server-rendered pages
  app.use(cookieParser());
  app.use(database(pool));
  app.use(session);

  app.use("/api", apiRouter());
  // server-rendered pages; forms submit as urlencoded.
  // accountRouter must come before wikiRouter so /login isn't read as a wiki.
  app.use(express.urlencoded({ extended: false }));
  app.use(accountRouter());
  app.use("/profile", profileRouter());
  app.use("/", wikiRouter());

  // app.get("/{*splat}", async (req, res, next) => {
  //   if (path.extname(req.path)) return next();
  //   const html = await fs.promises.readFile(
  //     path.join(publicDir, "index.html"),
  //     "utf8",
  //   );
  //   res.type("html").send(html.replace("<!-- importmap -->", importMapTag));
  // });

  return app;
}
