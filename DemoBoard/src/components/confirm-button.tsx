"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/** 폼 제출 전에 확인 창을 띄우는 버튼 */
export function ConfirmButton({
  message,
  onClick,
  ...props
}: ComponentProps<typeof Button> & { message: string }) {
  return (
    <Button
      type="submit"
      {...props}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
        onClick?.(e);
      }}
    />
  );
}
