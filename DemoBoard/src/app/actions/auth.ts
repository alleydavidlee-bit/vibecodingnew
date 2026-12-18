"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { createSession, deleteSession, hashPassword, verifyPassword } from "@/lib/auth";

export type AuthState = { error?: string; username?: string } | undefined;

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!USERNAME_RE.test(username)) {
    return { error: "아이디는 영문, 숫자, _ 로 3~20자여야 합니다.", username };
  }
  if (password.length < 4 || password.length > 100) {
    return { error: "비밀번호는 4자 이상이어야 합니다.", username };
  }
  if (password !== confirm) {
    return { error: "비밀번호 확인이 일치하지 않습니다.", username };
  }

  const exists = getDb().prepare("SELECT 1 FROM users WHERE username = ?").get(username);
  if (exists) return { error: "이미 사용 중인 아이디입니다.", username };

  const result = getDb()
    .prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)")
    .run(username, hashPassword(password));

  await createSession(Number(result.lastInsertRowid));
  redirect("/");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "아이디와 비밀번호를 입력하세요.", username };
  }

  const user = getDb()
    .prepare("SELECT id, password_hash FROM users WHERE username = ?")
    .get(username) as { id: number; password_hash: string } | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: "아이디 또는 비밀번호가 올바르지 않습니다.", username };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
