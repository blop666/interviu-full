"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Checkbox, Form, Input, InputGroup, Label, TextField } from "@heroui/react";
import { Eye, EyeClosed, WarningTriangle } from "iconoir-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useRegister } from "@/hooks/use-auth";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const register = useRegister();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!email.trim().includes("@")) {
      setErrorMsg("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMsg("Kata sandi minimal 8 karakter dengan kombinasi huruf dan angka.");
      return;
    }
    if (!consentAccepted) {
      setErrorMsg("Anda harus menyetujui kebijakan privasi dan pemakaian AI untuk mendaftar.");
      return;
    }

    try {
      await register.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        password,
        consentAccepted: true,
        consentVersion: "2026-12-v1",
      });
      router.push("/home");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Pendaftaran gagal. Silakan coba lagi."
      );
    }
  };

  return (
    <AuthShell
      title="Buat Akun InterviU"
      subtitle="Mulai berlatih wawancara Inggris, Jerman, atau Jepang dengan umpan balik terverifikasi."
    >
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Form onSubmit={handleSubmit} className="space-y-4">
        <TextField isRequired>
          <Label className="text-sm font-medium text-[var(--color-on-surface)]">
            Nama lengkap
          </Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Rani Putri"
            disabled={register.isPending}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm"
          />
        </TextField>

        <TextField isRequired>
          <Label className="text-sm font-medium text-[var(--color-on-surface)]">
            Email
          </Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            disabled={register.isPending}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm"
          />
        </TextField>

        <TextField isRequired>
          <Label className="text-sm font-medium text-[var(--color-on-surface)]">
            Kata sandi
          </Label>
          <InputGroup className="mt-1.5 flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pr-1.5">
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 karakter (huruf & angka)"
              disabled={register.isPending}
              className="w-full border-0 bg-transparent px-3.5 py-2.5 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)]"
            >
              {showPassword ? (
                <EyeClosed className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </InputGroup>
        </TextField>

        <div
          onClick={(e) => {
            if ((e.target as HTMLElement)?.closest("a")) return;
            if ((e.target as HTMLElement)?.closest("[data-slot='checkbox-content']")) return;
            setConsentAccepted((prev) => !prev);
          }}
          className="rounded-xl bg-[var(--color-surface-mist)]/60 p-3 cursor-pointer select-none"
        >
          <Checkbox
            isSelected={consentAccepted}
            onChange={setConsentAccepted}
            className="flex items-start gap-2.5 cursor-pointer"
          >
            <Checkbox.Content className="flex items-start gap-2.5 cursor-pointer">
              <Checkbox.Control className="mt-0.5 shrink-0">
                <Checkbox.Indicator />
              </Checkbox.Control>
              <span className="text-xs leading-relaxed text-[var(--color-on-surface)]">
                Saya menyetujui{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-medium text-[var(--color-primary)] underline hover:text-[var(--color-primary-hover)]"
                >
                  Kebijakan Privasi & Pemakaian AI
                </Link>
                . Hanya teks CV dan jawaban yang disimpan; berkas asli dan rekaman suara tidak
                pernah disimpan.
              </span>
            </Checkbox.Content>
          </Checkbox>
        </div>

        <Button
          type="submit"
          variant="primary"
          isDisabled={register.isPending}
          className="min-h-[44px] w-full rounded-full bg-[var(--color-primary)] text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]"
        >
          {register.isPending ? "Mendaftarkan..." : "Daftar & Mulai"}
        </Button>
      </Form>

      <p className="mt-5 text-center text-sm text-[var(--color-secondary)]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-medium text-[var(--color-primary)] underline-offset-4 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </AuthShell>
  );
}
