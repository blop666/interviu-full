"use client";

import { useState } from "react";
import { Button, Checkbox, Modal } from "@heroui/react";
import { ShieldCheck } from "iconoir-react";
import { useGrantConsent, useLogout } from "@/hooks/use-auth";

const CONSENT_VERSION = "2026-12-v1";

export function ConsentModal({ isOpen }: { isOpen: boolean }) {
  const [accepted, setAccepted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const grantConsent = useGrantConsent();
  const logout = useLogout();

  const handleConfirm = async () => {
    if (!accepted) {
      setErrorMsg("Centang persetujuan privasi terlebih dahulu untuk melanjutkan.");
      return;
    }
    setErrorMsg(null);
    try {
      await grantConsent.mutateAsync({
        version: CONSENT_VERSION,
        accepted: true,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan persetujuan."
      );
    }
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={() => {}}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="mx-4 max-w-md card-flat p-6">
            <Modal.Header className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <Modal.Heading className="font-serif-display text-xl text-[var(--color-on-surface)]">
                Persetujuan Privasi & AI
              </Modal.Heading>
            </Modal.Header>

            <Modal.Body className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--color-secondary)]">
              <p>
                Sebelum memulai latihan di InterviU, mohon pahami cara kami menjaga data Anda:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Hanya teks</strong> CV dan jawaban wawancara yang disimpan. Berkas PDF/DOCX
                  asli dan rekaman suara <strong>tidak pernah disimpan</strong>.
                </li>
                <li>
                  CV, lowongan, dan jawaban diproses oleh layanan AI untuk menyusun pertanyaan dan
                  umpan balik dua jalur.
                </li>
                <li>
                  Anda dapat mencabut persetujuan atau menghapus akun secara permanen kapan saja di
                  Pengaturan.
                </li>
              </ul>

              <Checkbox
                isSelected={accepted}
                onChange={setAccepted}
                className="mt-2 flex items-start gap-2.5 cursor-pointer"
              >
                <Checkbox.Content className="flex items-start gap-2.5 cursor-pointer">
                  <Checkbox.Control className="mt-0.5 shrink-0">
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <span className="text-sm text-[var(--color-on-surface)]">
                    Saya menyetujui kebijakan privasi dan pemakaian AI InterviU.
                  </span>
                </Checkbox.Content>
              </Checkbox>

              {errorMsg && (
                <p className="text-xs font-medium text-red-700">{errorMsg}</p>
              )}
            </Modal.Body>

            <Modal.Footer className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <Button
                variant="tertiary"
                onPress={() => logout.mutate()}
                isDisabled={logout.isPending || grantConsent.isPending}
                className="min-h-[44px] rounded-full"
              >
                Keluar
              </Button>
              <Button
                variant="primary"
                onPress={handleConfirm}
                isDisabled={grantConsent.isPending}
                className="min-h-[44px] rounded-full bg-[var(--color-primary)] text-white"
              >
                {grantConsent.isPending ? "Menyimpan..." : "Setuju & Lanjutkan"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
