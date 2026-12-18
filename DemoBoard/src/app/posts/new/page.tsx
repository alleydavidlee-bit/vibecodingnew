import { createPost } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "글쓰기 | DemoBoard" };

export default async function NewPostPage() {
  await requireUser();
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 p-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">글쓰기</CardTitle>
        </CardHeader>
        <CardContent>
          <PostForm action={createPost} submitLabel="등록" cancelHref="/" />
        </CardContent>
      </Card>
    </main>
  );
}
