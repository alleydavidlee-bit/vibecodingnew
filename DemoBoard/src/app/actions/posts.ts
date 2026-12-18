"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getPost } from "@/lib/posts";

export type PostFormState = { error?: string; title?: string; content?: string } | undefined;

function readPostForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  if (!title) return { title, content, error: "제목을 입력하세요." };
  if (title.length > 100) return { title, content, error: "제목은 100자 이하로 입력하세요." };
  if (!content) return { title, content, error: "내용을 입력하세요." };
  if (content.length > 10000) return { title, content, error: "내용은 10,000자 이하로 입력하세요." };
  return { title, content };
}

export async function createPost(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  const user = await requireUser();
  const { title, content, error } = readPostForm(formData);
  if (error) return { error, title, content };

  const sql = await getDb();
  const [post] = (await sql`
    INSERT INTO posts (title, content, author_id) VALUES (${title}, ${content}, ${user.id})
    RETURNING id`) as { id: number }[];

  revalidatePath("/");
  redirect(`/posts/${post.id}`);
}

export async function updatePost(
  postId: number,
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await requireUser();
  const post = await getPost(postId);
  if (!post) return { error: "게시글을 찾을 수 없습니다." };
  if (post.author_id !== user.id) return { error: "본인이 작성한 글만 수정할 수 있습니다." };

  const { title, content, error } = readPostForm(formData);
  if (error) return { error, title, content };

  const sql = await getDb();
  await sql`UPDATE posts SET title = ${title}, content = ${content}, updated_at = now() WHERE id = ${postId}`;

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  redirect(`/posts/${postId}`);
}

export async function deletePost(postId: number) {
  const user = await requireUser();
  const post = await getPost(postId);
  if (!post || post.author_id !== user.id) return;

  const sql = await getDb();
  await sql`DELETE FROM posts WHERE id = ${postId}`;
  revalidatePath("/");
  redirect("/");
}

export async function addComment(postId: number, formData: FormData) {
  const user = await requireUser();
  const content = String(formData.get("content") ?? "").trim();
  if (!content || content.length > 1000) return;
  if (!(await getPost(postId))) return;

  const sql = await getDb();
  await sql`INSERT INTO comments (post_id, author_id, content) VALUES (${postId}, ${user.id}, ${content})`;
  revalidatePath(`/posts/${postId}`);
}

export async function deleteComment(postId: number, commentId: number) {
  const user = await requireUser();
  const sql = await getDb();
  await sql`DELETE FROM comments WHERE id = ${commentId} AND author_id = ${user.id}`;
  revalidatePath(`/posts/${postId}`);
}
