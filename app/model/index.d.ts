// this file is just for type checking. is not actually run...

export interface User {
  id: number;
  username: string;
  email?: string;
  active: boolean;
  created_at: Date;
}

export type UserView = Pick<User, "id" | "username" | "email" | "created_at">;

export interface Site {
  id: number;
  slug: string;
  name: string;
  description: string;
  owner: User;
  created_at: Date;
}

/** A row in the pages table (an article's metadata; content is in revisions). */
export interface Page {
  id: number;
  site_id: number;
  title: string;
  slug: string;
  current_revision_id: number | null;
  meta: { topics?: string[] };
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

/** One article in a wiki's list: what pages.listBySite returns. */
export type ArticleSummary = Pick<
  Page,
  "id" | "site_id" | "title" | "slug" | "meta" | "created_at" | "updated_at"
>;

/**
 * A full article with its current content: what pages.findBySlug returns,
 * and what loadArticle puts on req.article.
 */
export interface Article extends ArticleSummary {
  /** markdown from the current revision */
  content: string;
  /** username of the current revision's author; null if the account was deleted */
  author: string | null;
  /** when the current revision was written, i.e. last edited */
  revised_at: Date;
}

export interface AuthorPages {
  author_id: number;
  site_slug: string;
  post_slug: string;
  title: string;
  site_name: string;
}
