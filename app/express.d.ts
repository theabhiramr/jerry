import { PoolClient } from "pg";
import type { Article, Site, User } from "./model/index.d.ts";

declare global {
  namespace Express {
    interface Request {
      user?: Pick<User, "id" | "username"> | null;
      site?: Pick<Site, "id" | "slug"> | null;
      wiki?: Pick<Site, "id" | "slug" | "name" | "description"> | null;
      article?: Article | null; // set by loadArticle
      db?: PoolClient | null;
      tx?: <T>(fn: (client: PoolClient) => Promise<T>) => Promise<T> | null;
    }
  }
}
