import "server-only";
import { getDb } from "./db";

export const PAGE_SIZE = 10;

export type PostListItem = {
  id: number;
  title: string;
  author: string;
  views: number;
  created_at: string;
  comment_count: number;
};

export type Post = {
  id: number;
  title: string;
  content: string;
  author_id: number;
  author: string;
  views: number;
  created_at: string;
  updated_at: string;
};

export type Comment = {
  id: number;
  content: string;
  author_id: number;
  author: string;
  created_at: string;
};

export function listPosts(page: number, query: string) {
  const like = `%${query}%`;
  const where = query ? "WHERE p.title LIKE ? OR p.content LIKE ? OR u.username LIKE ?" : "";
  const params = query ? [like, like, like] : [];

  const { total } = getDb()
    .prepare(`SELECT COUNT(*) AS total FROM posts p JOIN users u ON u.id = p.author_id ${where}`)
    .get(...params) as { total: number };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);

  const posts = getDb()
    .prepare(
      `SELECT p.id, p.title, u.username AS author, p.views, p.created_at,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
         FROM posts p JOIN users u ON u.id = p.author_id
         ${where}
        ORDER BY p.id DESC
        LIMIT ? OFFSET ?`,
    )
    .all(...params, PAGE_SIZE, (current - 1) * PAGE_SIZE) as PostListItem[];

  return { posts, total, totalPages, page: current };
}

export function getPost(id: number): Post | undefined {
  return getDb()
    .prepare(
      `SELECT p.*, u.username AS author
         FROM posts p JOIN users u ON u.id = p.author_id
        WHERE p.id = ?`,
    )
    .get(id) as Post | undefined;
}

export function incrementViews(id: number) {
  getDb().prepare("UPDATE posts SET views = views + 1 WHERE id = ?").run(id);
}

export function listComments(postId: number): Comment[] {
  return getDb()
    .prepare(
      `SELECT c.id, c.content, c.author_id, u.username AS author, c.created_at
         FROM comments c JOIN users u ON u.id = c.author_id
        WHERE c.post_id = ?
        ORDER BY c.id ASC`,
    )
    .all(postId) as Comment[];
}

/** SQLite의 UTC 시각 문자열을 한국 시간으로 표시합니다. */
export function formatDate(value: string, withTime = false) {
  const date = new Date(value.replace(" ", "T") + "Z");
  return date.toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}
