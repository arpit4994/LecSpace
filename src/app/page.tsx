import { Suspense } from "react";
import { BatchesDashboardClient } from "@/components/BatchesDashboardClient";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#181922] text-xs text-zinc-400">
          Loading...
        </div>
      }
    >
      <BatchesDashboardClient />
    </Suspense>
  );
}
