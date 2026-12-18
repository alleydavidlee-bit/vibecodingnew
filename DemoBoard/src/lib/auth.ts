import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { getDb } from "./db";

const SESSION_COOKIE = "demoboard_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7일

export type User = { id: number; username: string };

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = crypto.scryptSync(password, salt, expected.length);
  return crypto.timingSafeEqual(expected, actual);
}

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const sql = await getDb();
  await sql`INSERT INTO sessions (token, user_id, expires_at) VALUES (${token}, ${userId}, ${expiresAt})`;
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const sql = await getDb();
    await sql`DELETE FROM sessions WHERE token = ${token}`;
  }
  cookieStore.delete(SESSION_COOKIE);
}

/** 현재 로그인한 사용자. 없으면 null. 한 요청 안에서는 한 번만 조회합니다. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const sql = await getDb();
  const [row] = (await sql`
    SELECT u.id, u.username, s.expires_at < now() AS expired
      FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ${token}`) as { id: number; username: string; expired: boolean }[];

  if (!row) return null;
  if (row.expired) {
    await sql`DELETE FROM sessions WHERE token = ${token}`;
    return null;
  }
  return { id: row.id, username: row.username };
});

/** 로그인이 필요한 페이지/액션에서 사용합니다. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
