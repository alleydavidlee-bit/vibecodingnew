import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, Pencil, Trash2, X } from "lucide-react";
import { addComment, deleteComment, deletePost } from "@/app/actions/posts";
import { ConfirmButton } from "@/components/confirm-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { formatDate, getPost, incrementViews, isValidId, listComments } from "@/lib/posts";

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const postId = Number(id);
  if (!isValidId(postId)) notFound();

  await incrementViews(postId);
  const [post, comments] = await Promise.all([getPost(postId), listComments(postId)]);
  if (!post) notFound();
  const isAuthor = post.author_id === user.id;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 p-4 py-8">
      <div>
        <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft />
          목록으로
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl break-words">{post.title}</CardTitle>
          <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-foreground">{post.author}</span>
            <span>{formatDate(post.created_at, true)}</span>
            {post.updated_at.getTime() - post.created_at.getTime() > 1000 && <span>(수정됨)</span>}
            <span className="flex items-center gap-1">
              <Eye className="size-3.5" />
              {post.views}
            </span>
          </CardDescription>
        </CardHeader>
        <Separator />
        <CardContent>
          <div className="min-h-40 py-2 text-base leading-7 whitespace-pre-wrap break-words">{post.content}</div>
        </CardContent>
        {isAuthor && (
          <CardFooter className="justify-end gap-2 border-t py-3">
            <Link href={`/posts/${post.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              <Pencil />
              수정
            </Link>
            <form action={deletePost.bind(null, post.id)}>
              <ConfirmButton variant="destructive" size="sm" message="이 글을 삭제할까요? 댓글도 함께 삭제됩니다.">
                <Trash2 />
                삭제
              </ConfirmButton>
            </form>
          </CardFooter>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>댓글 {comments.length}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {comments.length > 0 && (
            <ul className="flex flex-col divide-y">
              {comments.map((c) => (
                <li key={c.id} className="flex items-start justify-between gap-3 py-3 first:pt-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{c.author}</span>
                      <span className="text-muted-foreground">{formatDate(c.created_at, true)}</span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap break-words">{c.content}</p>
                  </div>
                  {c.author_id === user.id && (
                    <form action={deleteComment.bind(null, post.id, c.id)}>
                      <ConfirmButton variant="ghost" size="icon-sm" message="댓글을 삭제할까요?" aria-label="댓글 삭제">
                        <X />
                      </ConfirmButton>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
          <form action={addComment.bind(null, post.id)} className="flex flex-col gap-2">
            <Textarea name="content" rows={3} maxLength={1000} placeholder="댓글을 입력하세요" required />
            <div className="flex justify-end">
              <Button type="submit">댓글 등록</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
