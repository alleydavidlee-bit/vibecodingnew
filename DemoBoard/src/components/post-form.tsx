"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { PostFormState } from "@/app/actions/posts";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  action: (state: PostFormState, formData: FormData) => Promise<PostFormState>;
  initial?: { title: string; content: string };
  submitLabel: string;
  cancelHref: string;
};

export function PostForm({ action, initial, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">제목</Label>
        <Input
          id="title"
          name="title"
          maxLength={100}
          defaultValue={state?.title ?? initial?.title}
          placeholder="제목을 입력하세요"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="content">내용</Label>
        <Textarea
          id="content"
          name="content"
          rows={14}
          maxLength={10000}
          defaultValue={state?.content ?? initial?.content}
          placeholder="내용을 입력하세요"
          className="min-h-72"
          required
        />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className={buttonVariants({ variant: "outline" })}>
          취소
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "저장 중..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
