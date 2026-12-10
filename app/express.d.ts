import { PoolClient } from "pg";
import type { Article, Site, UserView } from "./model/index.d.ts";

declare global {
  namespace Express {
    interface Request {
      user?: UserView | null;
      site?: Pick<Site, "id" | "slug"> | null;
      wiki?: Pick<Site, "id" | "slug" | "name" | "description"> | null;
      article?: Article | null; // set by loadArticle
      db?: PoolClient | null;
      tx?: <T>(fn: (client: PoolClient) => Promise<T>) => Promise<T> | null;
    }
  }
}
