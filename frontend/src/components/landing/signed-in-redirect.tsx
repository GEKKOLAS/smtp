"use client";

import { homePath } from "@/lib/hooks/use-media-query";
import { useSession } from "@/lib/hooks/use-session";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

/** For visitors who carry a session cookie: into the app if it still works, else the landing page. */
export function SignedInRedirect({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isLoading } = useSession();

  useEffect(() => {
    if (user) router.replace(homePath());
  }, [user, router]);

  if (isLoading || user) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }
  return children;
}
