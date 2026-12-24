"use client";

import { useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { makeQueryClient } from "@/lib/query-client";
import { OfflineBanner } from "@/components/sys/OfflineBanner";
import { QuotaExceededModal } from "@/components/sys/QuotaExceededModal";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <OfflineBanner />
      {children}
      <QuotaExceededModal />
    </QueryClientProvider>
  );
}
