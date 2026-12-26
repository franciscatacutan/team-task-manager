import { Suspense, type ReactNode } from "react";

export default function RouteContent({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="grid min-h-32 place-items-center text-sm text-muted-foreground"
        >
          Loading page…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
