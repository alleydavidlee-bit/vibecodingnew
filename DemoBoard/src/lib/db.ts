import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

declare global {
  var __demoboardSchema: Promise<void> | undefined;
}

function connect(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL 환경변수가 없습니다. .env 파일을 확인하세요.");
  return neon(url);
}

const sql = connect();

/** 테이블이 없으면 만듭니다. 서버 프로세스마다 한 번만 실행됩니다. */
async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      username      TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_idx ON users (lower(username))`;
  await sql`
    CREATE TABLE IF NOT EXISTS sessions (
      token      TEXT PRIMARY KEY,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS posts (
      id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title      TEXT NOT NULL,
      content    TEXT NOT NULL,
      author_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      views      INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS comments (
      id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      author_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content    TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS comments_post_id_idx ON comments (post_id)`;
}

/** 스키마 준비가 끝난 Neon 쿼리 함수. sql`...` 태그로 매개변수를 안전하게 넘깁니다. */
export async function getDb() {
  globalThis.__demoboardSchema ??= ensureSchema().catch((err) => {
    globalThis.__demoboardSchema = undefined; // 다음 요청에서 다시 시도
    throw err;
  });
  await globalThis.__demoboardSchema;
  return sql;
}
