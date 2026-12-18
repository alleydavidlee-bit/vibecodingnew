import Link from "next/link";
import { LogOut, MessageSquareText, UserRound } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <MessageSquareText className="size-5" />
          DemoBoard
        </Link>
        {user && (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <UserRound className="size-4" />
              {user.username}
            </span>
            <form action={logout}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut />
                로그아웃
              </Button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
