"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-heading text-3xl">Something went wrong</h1>
      <p className="text-muted-foreground">An unexpected error occurred while rendering this page.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
