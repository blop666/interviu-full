"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Modal } from "@heroui/react";
import { Eye, WarningTriangle } from "iconoir-react";
import { subscribeSystemEvent } from "@/lib/api-client";

export function QuotaExceededModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    return subscribeSystemEvent("quota:exceeded", () => setOpen(true));
  }, []);

  return (
    <Modal isOpen={open} onOpenChange={setOpen}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="mx-4 max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <Modal.CloseTrigger />
            <Modal.Header className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-800">
                <WarningTriangle className="h-5 w-5" />
              </div>
              <Modal.Heading className="font-serif-display text-xl text-[var(--color-on-surface)]">
                Kuota latihan harian tercapai
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body className="mt-3 text-sm leading-relaxed text-[var(--color-secondary)]">
              <p>
                Batas harian Anda (3 sesi baru atau 40 pemanggilan AI) sudah terpakai untuk hari
                ini dan akan direset pukul <strong>00:00 WIB</strong>.
              </p>
              <p className="mt-2">
                Anda tetap dapat mempelajari contoh wawancara lengkap, koreksi terverifikasi, dan
                kartu pengucapan di Sesi Contoh tanpa mengurangi kuota.
              </p>
            </Modal.Body>
            <Modal.Footer className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <Button
                variant="tertiary"
                onPress={() => setOpen(false)}
                className="min-h-[44px] rounded-full"
              >
                Tutup
              </Button>
              <Link
                href="/contoh"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Lihat Sesi Contoh
              </Link>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
