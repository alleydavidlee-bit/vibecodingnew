import "server-only";
import { getDb } from "./db";

export const PAGE_SIZE = 10;

export type PostListItem = {
  id: number;
  title: string;
  author: string;
  views: number;
  created_at: Date;
  comment_count: number;
};

export type Post = {
  id: number;
  title: string;
  content: string;
  author_id: number;
  author: string;
  views: number;
  created_at: Date;
  updated_at: Date;
};

export type Comment = {
  id: number;
  content: string;
  author_id: number;
  author: string;
  created_at: Date;
};

export async function listPosts(page: number, query: string) {
  const sql = await getDb();
  // 검색어가 없으면 '%%' 패턴이 되어 모든 글과 일치합니다.
  const like = `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

  const [{ total }] = (await sql`
    SELECT COUNT(*)::int AS total
      FROM posts p JOIN users u ON u.id = p.author_id
     WHERE p.title ILIKE ${like} OR p.content ILIKE ${like} OR u.username ILIKE ${like}`) as {
    total: number;
  }[];

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);

  const posts = (await sql`
    SELECT p.id, p.title, u.username AS author, p.views, p.created_at,
           (SELECT COUNT(*)::int FROM comments c WHERE c.post_id = p.id) AS comment_count
      FROM posts p JOIN users u ON u.id = p.author_id
     WHERE p.title ILIKE ${like} OR p.content ILIKE ${like} OR u.username ILIKE ${like}
     ORDER BY p.id DESC
     LIMIT ${PAGE_SIZE} OFFSET ${(current - 1) * PAGE_SIZE}`) as PostListItem[];

  return { posts, total, totalPages, page: current };
}

/** URL의 id가 PostgreSQL INTEGER 범위의 양의 정수인지 확인합니다. */
export function isValidId(id: number) {
  return Number.isInteger(id) && id > 0 && id <= 2_147_483_647;
}

export async function getPost(id: number): Promise<Post | undefined> {
  if (!isValidId(id)) return undefined;
  const sql = await getDb();
  const rows = (await sql`
    SELECT p.*, u.username AS author
      FROM posts p JOIN users u ON u.id = p.author_id
     WHERE p.id = ${id}`) as Post[];
  return rows[0];
}

export async function incrementViews(id: number) {
  const sql = await getDb();
  await sql`UPDATE posts SET views = views + 1 WHERE id = ${id}`;
}

export async function listComments(postId: number): Promise<Comment[]> {
  const sql = await getDb();
  return (await sql`
    SELECT c.id, c.content, c.author_id, u.username AS author, c.created_at
      FROM comments c JOIN users u ON u.id = c.author_id
     WHERE c.post_id = ${postId}
     ORDER BY c.id ASC`) as Comment[];
}

/** DB 시각을 한국 시간으로 표시합니다. */
export function formatDate(value: Date | string, withTime = false) {
  return new Date(value).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}
