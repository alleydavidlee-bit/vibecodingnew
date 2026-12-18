import { notFound, redirect } from "next/navigation";
import { updatePost } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getPost } from "@/lib/posts";

export const metadata = { title: "글 수정 | DemoBoard" };

export default async function EditPostPage({ params }: PageProps<"/posts/[id]/edit">) {
  const user = await requireUser();
  const { id } = await params;
  const post = await getPost(Number(id));
  if (!post) notFound();
  if (post.author_id !== user.id) redirect(`/posts/${post.id}`);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 p-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">글 수정</CardTitle>
        </CardHeader>
        <CardContent>
          <PostForm
            action={updatePost.bind(null, post.id)}
            initial={{ title: post.title, content: post.content }}
            submitLabel="수정 완료"
            cancelHref={`/posts/${post.id}`}
          />
        </CardContent>
      </Card>
    </main>
  );
}
