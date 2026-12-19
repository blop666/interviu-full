"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  Skeleton,
  TextField,
} from "@heroui/react";
import { Check, Trash, WarningTriangle } from "iconoir-react";
import { LanguageNotesManager } from "@/components/prof/LanguageNotesManager";
import { useMe } from "@/hooks/use-auth";
import {
  useDeleteAccount,
  useRevokeConsent,
  useSettings,
  useUpdateSettings,
} from "@/hooks/use-settings";
import type { InterviewMode, TargetLang } from "@/types/profile";

export default function SettingsPage() {
  const router = useRouter();
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";
  const isDemoJudge = meData?.user.role === "DEMO_JUDGE";

  const { data: settings, isLoading } = useSettings(userId);
  const updateSettings = useUpdateSettings(userId);
  const revokeConsent = useRevokeConsent(userId);
  const deleteAccount = useDeleteAccount();

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [langDraft, setLangDraft] = useState<TargetLang | null>(null);
  const [modeDraft, setModeDraft] = useState<InterviewMode | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (isLoading || !settings) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>
    );
  }

  const currentName = nameDraft ?? settings.name;
  const currentLang = langDraft ?? settings.defaultTargetLang;
  const currentMode = modeDraft ?? settings.defaultMode;
  const isDirty =
    currentName.trim() !== settings.name ||
    currentLang !== settings.defaultTargetLang ||
    currentMode !== settings.defaultMode;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    setErrorMsg(null);
    if (currentName.trim().length < 2) {
      setErrorMsg("Nama minimal 2 karakter.");
      return;
    }
    await updateSettings.mutateAsync({
      name: currentName.trim(),
      defaultTargetLang: currentLang,
      defaultMode: currentMode,
    });
    setNameDraft(null);
    setLangDraft(null);
    setModeDraft(null);
    setSavedNotice(true);
  };

  const handleHardDelete = async () => {
    if (confirmText !== "HAPUS") return;
    await deleteAccount.mutateAsync({ confirmationText: "HAPUS" });
    setDeleteOpen(false);
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
          Pengaturan Akun &amp; Privasi
        </h1>
        <p className="mt-1 text-sm text-[var(--color-secondary)]">
          Kelola identitas, preferensi latihan, catatan bahasa, dan kendali penuh atas data Anda.
        </p>
      </div>

      <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
        <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
          Identitas &amp; Preferensi Default
        </h2>

        {savedNotice && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Pengaturan berhasil disimpan.</span>
          </div>
        )}
        {errorMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
            <WarningTriangle className="h-4 w-4" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <TextField>
            <Label className="text-xs font-medium text-[var(--color-on-surface)]">
              Nama lengkap
            </Label>
            <Input
              type="text"
              value={currentName}
              onChange={(e) => setNameDraft(e.target.value)}
              disabled={isDemoJudge}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
            />
          </TextField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              aria-label="Bahasa target default"
              value={currentLang}
              onChange={(key) =>
                setLangDraft(key === null ? null : (String(key) as TargetLang))
              }
              isDisabled={isDemoJudge}
            >
              <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                Bahasa Target Default
              </Label>
              <Select.Trigger className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm">
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id="en-US" textValue="Inggris (en-US)">
                    Inggris (en-US)
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="de-DE" textValue="Jerman (de-DE)">
                    Jerman (de-DE)
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="ja-JP" textValue="Jepang (ja-JP)">
                    Jepang (ja-JP)
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                </ListBox>
              </Select.Popover>
            </Select>
            <Select
              aria-label="Mode default"
              value={currentMode}
              onChange={(key) =>
                setModeDraft(key === null ? null : (String(key) as InterviewMode))
              }
              isDisabled={isDemoJudge}
            >
              <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                Mode Default
              </Label>
              <Select.Trigger className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm">
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id="practice" textValue="Mode Latihan">
                    Mode Latihan
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="simulation" textValue="Mode Simulasi">
                    Mode Simulasi
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                </ListBox>
              </Select.Popover>
            </Select>
          </div>

          <Button
            type="submit"
            variant="primary"
            isDisabled={!isDirty || updateSettings.isPending || isDemoJudge}
            className="min-h-[44px] rounded-full bg-[var(--color-primary)] px-6 text-sm font-medium text-white"
          >
            {updateSettings.isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </form>
      </Card>

      {userId && <LanguageNotesManager userId={userId} />}

      <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
        <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
          Persetujuan Privasi &amp; AI
        </h2>
        <p className="mt-1 text-xs text-[var(--color-secondary)]">
          Status saat ini: <strong>{settings.consent.status}</strong> (versi{" "}
          {settings.consent.version}).
        </p>
        <Button
          type="button"
          variant="outline"
          isDisabled={isDemoJudge || revokeConsent.isPending || settings.consent.status === "revoked"}
          onPress={() => revokeConsent.mutate()}
          className="mt-4 min-h-[40px] rounded-full border-[var(--color-border)] text-xs"
        >
          {revokeConsent.isPending ? "Memproses..." : "Cabut Persetujuan"}
        </Button>
      </Card>

      {/* Danger Zone */}
      <Card className="rounded-2xl border border-red-200 bg-red-50/40 p-5 sm:p-6">
        <h2 className="font-serif-display text-lg text-red-900">
          Zona Berbahaya — Hapus Akun Permanen
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-red-800">
          Menghapus akun akan menghapus permanen seluruh CV, riwayat sesi, laporan, dan catatan
          bahasa Anda tanpa bisa dikembalikan.
        </p>
        {isDemoJudge ? (
          <p className="mt-3 text-xs font-medium text-amber-800">
            Akun Demo Juri tidak dapat dihapus permanen. Gunakan tombol Reset Data Demo di banner
            atas.
          </p>
        ) : (
          <Button
            type="button"
            variant="danger"
            onPress={() => setDeleteOpen(true)}
            className="mt-4 min-h-[44px] rounded-full text-xs font-medium"
          >
            <Trash className="h-4 w-4" />
            Hapus Akun &amp; Data Permanen
          </Button>
        )}
      </Card>

      <Modal isOpen={deleteOpen} onOpenChange={setDeleteOpen}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="mx-4 max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading className="font-serif-display text-lg text-red-800">
                  Konfirmasi Hapus Permanen
                </Modal.Heading>
              </Modal.Header>
              <Modal.Body className="mt-3 space-y-3 text-sm text-[var(--color-secondary)]">
                <p>
                  Ketik <strong>HAPUS</strong> dengan huruf kapital untuk menghapus seluruh data
                  Anda secara permanen.
                </p>
                <Input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Ketik HAPUS"
                  className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm"
                />
              </Modal.Body>
              <Modal.Footer className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                <Button
                  variant="tertiary"
                  onPress={() => {
                    setDeleteOpen(false);
                    setConfirmText("");
                  }}
                  className="min-h-[44px] rounded-full"
                >
                  Batal
                </Button>
                <Button
                  variant="danger"
                  isDisabled={confirmText !== "HAPUS" || deleteAccount.isPending}
                  onPress={handleHardDelete}
                  className="min-h-[44px] rounded-full"
                >
                  {deleteAccount.isPending ? "Menghapus..." : "Hapus Permanen"}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
