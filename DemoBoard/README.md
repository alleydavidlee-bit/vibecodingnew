# DemoBoard

Next.js 16 (App Router) + TypeScript + shadcn/ui 기반 게시판입니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
```

Node.js 22.13 이상이 필요합니다 (내장 `node:sqlite` 사용).

## 기능

- 아이디/비밀번호 회원가입·로그인·로그아웃 (로그인해야 게시판 이용 가능)
- 게시글 목록(페이지네이션, 검색), 작성, 상세 보기(조회수), 수정, 삭제 — 수정·삭제는 작성자만
- 댓글 작성/삭제

## 구조

| 경로 | 설명 |
| --- | --- |
| `src/lib/db.ts` | SQLite 연결과 테이블 생성 (`data/demoboard.db`) |
| `src/lib/auth.ts` | 비밀번호 해시(scrypt), 세션 쿠키, `requireUser()` |
| `src/lib/posts.ts` | 게시글/댓글 조회 |
| `src/app/actions/` | 회원가입·로그인, 게시글·댓글 Server Actions |
| `src/app/` | 페이지 (`/`, `/login`, `/signup`, `/posts/new`, `/posts/[id]`, `/posts/[id]/edit`) |

데이터를 초기화하려면 서버를 끄고 `data` 폴더를 지우세요.
