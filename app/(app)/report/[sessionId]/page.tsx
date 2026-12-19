"use client";

import { use } from "react";
import { ReportDashboardView } from "@/components/report/ReportDashboardView";

export default function ReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  return <ReportDashboardView initialSessionId={sessionId} />;
}
