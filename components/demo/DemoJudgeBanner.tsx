"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertDialog, Button } from "@heroui/react";
import { Refresh } from "iconoir-react";
import { useMe } from "@/hooks/use-auth";
import { useResetDemo } from "@/hooks/use-demo";

export function DemoJudgeBanner() {
  const router = useRouter();
  const { data: meData } = useMe();
  const resetDemo = useResetDemo();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (meData?.user.role !== "DEMO_JUDGE") return null;

  const handleReset = async () => {
    await resetDemo.mutateAsync();
    setConfirmOpen(false);
    router.push("/home");
  };

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          Mode Demo Juri (Sandbox) — Data terisolasi dari pengguna nyata.
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onPress={() => setConfirmOpen(true)}
          className="min-h-[34px] rounded-full border-amber-300 bg-white px-3 text-xs font-medium text-amber-900"
        >
          <Refresh className="h-3.5 w-3.5" />
          Reset Data Demo
        </Button>
      </div>

      <AlertDialog isOpen={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="mx-4 max-w-sm rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <AlertDialog.Header>
                <AlertDialog.Heading className="font-serif-display text-lg text-[var(--color-on-surface)]">
                  Reset sandbox demo?
                </AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body className="mt-2 text-sm text-[var(--color-secondary)]">
                Seluruh sesi uji coba di akun demo akan dikembalikan ke kondisi awal.
              </AlertDialog.Body>
              <AlertDialog.Footer className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="tertiary"
                  onPress={() => setConfirmOpen(false)}
                  className="min-h-[40px] rounded-full"
                >
                  Batal
                </Button>
                <Button
                  variant="primary"
                  onPress={handleReset}
                  isDisabled={resetDemo.isPending}
                  className="min-h-[40px] rounded-full bg-[var(--color-primary)] text-white"
                >
                  {resetDemo.isPending ? "Mereset..." : "Reset Sekarang"}
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>
    </div>
  );
}
