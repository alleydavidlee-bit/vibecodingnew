# DemoBoard

Next.js 16 (App Router) + TypeScript + shadcn/ui 기반 게시판입니다.

## 실행

```bash
npm install
cp .env.example .env   # DATABASE_URL에 Neon 접속 문자열을 넣으세요
npm run dev            # http://localhost:3000
```

데이터는 [Neon](https://neon.tech) PostgreSQL에 저장됩니다. 테이블은 서버가 처음 DB에 접근할 때 자동으로 만들어집니다.

## 기능

- 아이디/비밀번호 회원가입·로그인·로그아웃 (로그인해야 게시판 이용 가능)
- 게시글 목록(페이지네이션, 검색), 작성, 상세 보기(조회수), 수정, 삭제 — 수정·삭제는 작성자만
- 댓글 작성/삭제

## 구조

| 경로 | 설명 |
| --- | --- |
| `src/lib/db.ts` | Neon(PostgreSQL) 연결과 테이블 생성 (`DATABASE_URL`) |
| `src/lib/auth.ts` | 비밀번호 해시(scrypt), 세션 쿠키, `requireUser()` |
| `src/lib/posts.ts` | 게시글/댓글 조회 |
| `src/app/actions/` | 회원가입·로그인, 게시글·댓글 Server Actions |
| `src/app/` | 페이지 (`/`, `/login`, `/signup`, `/posts/new`, `/posts/[id]`, `/posts/[id]/edit`) |

