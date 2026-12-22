"use client";

import { useEffect } from "react";
import { GlassSurface } from "@moerat/liquid-glass/react";
import { RotateCcw } from "@/components/shared/site-icons";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-clip border-x border-b-2 bg-background px-6 py-16 text-center">
      <div className="space-y-3">
        <p className="font-mono text-xs text-destructive">Something went wrong</p>
        <h1 className="text-xl font-medium tracking-tight">An error occurred</h1>
        <p className="text-sm text-muted-foreground max-w-md">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="pt-4">
          <GlassSurface
            as="button"
            type="button"
            onClick={() => reset()}
            radius="capsule"
            className="glass inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs active:scale-95"
          >
            <RotateCcw className="size-3.5" />
            Try again
          </GlassSurface>
        </div>
      </div>
    </main>
  );
}
