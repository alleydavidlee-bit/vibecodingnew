import Link from "next/link";
import { PenLine, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth";
import { formatDate, listPosts, PAGE_SIZE } from "@/lib/posts";
import { cn } from "@/lib/utils";

export default async function BoardPage({ searchParams }: PageProps<"/">) {
  await requireUser();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const pageParam = Number(typeof sp.page === "string" ? sp.page : 1);
  const { posts, total, totalPages, page } = await listPosts(Number.isFinite(pageParam) ? pageParam : 1, q);

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 p-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">자유게시판</CardTitle>
          <CardDescription>
            {q ? `"${q}" 검색 결과 ${total}건` : `전체 글 ${total}건`}
          </CardDescription>
          <CardAction>
            <Link href="/posts/new" className={buttonVariants()}>
              <PenLine />
              글쓰기
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form action="/" className="flex gap-2">
            <Input name="q" defaultValue={q} placeholder="제목, 내용, 작성자 검색" className="max-w-xs" />
            <Button type="submit" variant="outline">
              <Search />
              검색
            </Button>
            {q && (
              <Link href="/" className={buttonVariants({ variant: "ghost" })}>
                초기화
              </Link>
            )}
          </form>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">번호</TableHead>
                <TableHead>제목</TableHead>
                <TableHead className="w-28">작성자</TableHead>
                <TableHead className="w-28 text-center">작성일</TableHead>
                <TableHead className="w-16 text-center">조회</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    {q ? "검색 결과가 없습니다." : "아직 작성된 글이 없습니다. 첫 글을 남겨보세요!"}
                  </TableCell>
                </TableRow>
              ) : (
                posts.map((post, i) => (
                  <TableRow key={post.id}>
                    <TableCell className="text-center text-muted-foreground">
                      {total - (page - 1) * PAGE_SIZE - i}
                    </TableCell>
                    <TableCell className="max-w-0">
                      <Link href={`/posts/${post.id}`} className="flex items-center gap-2 hover:underline">
                        <span className="truncate">{post.title}</span>
                        {post.comment_count > 0 && (
                          <Badge variant="secondary" className="shrink-0">
                            {post.comment_count}
                          </Badge>
                        )}
                      </Link>
                    </TableCell>
                    <TableCell className="truncate">{post.author}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{formatDate(post.created_at)}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{post.views}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-1" aria-label="페이지">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={pageHref(p)}
                  aria-current={p === page ? "page" : undefined}
                  className={cn(buttonVariants({ variant: p === page ? "default" : "ghost", size: "sm" }), "min-w-8")}
                >
                  {p}
                </Link>
              ))}
            </nav>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
