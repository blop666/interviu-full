"use client";

import { use } from "react";
import Link from "next/link";
import { Card, Skeleton } from "@heroui/react";
import { ArrowLeft } from "iconoir-react";
import { ProfileReviewCard } from "@/components/prof/ProfileReviewCard";
import { SessionPlanBuilder } from "@/components/plan/SessionPlanBuilder";
import { useMe } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";

export default function UnderstandPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";
  const { data: profile, isLoading } = useProfile(userId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/setup"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)] hover:text-[var(--color-on-surface)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Setup
          </Link>
          <h1 className="mt-1 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
            Pahami Profil &amp; Rencana
          </h1>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            ID Sesi: <span className="font-mono">{sessionId}</span>
          </p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : !profile ? (
          <Card className="card-tinted motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-6 text-center">
          <p className="text-sm font-medium text-[var(--color-on-surface)]">
            Profil CV belum tersedia.
          </p>
          <Link
            href="/setup"
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white"
          >
            Unggah CV di Setup
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProfileReviewCard userId={userId} profile={profile} />
          </div>
          <div className="lg:col-span-6">
            <SessionPlanBuilder
              userId={userId}
              profileId={profile.id}
              isProfileConfirmed={profile.isConfirmed}
              initialSessionId={sessionId}
            />
          </div>
        </div>
      )}
    </div>
  );
}
