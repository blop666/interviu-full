import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { SessionExpiredModal } from "@/components/sys/SessionExpiredModal";

import { DemoJudgeBanner } from "@/components/demo/DemoJudgeBanner";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <DemoJudgeBanner />
      <AppShell>{children}</AppShell>
      <SessionExpiredModal />
    </AuthGuard>
  );
}
