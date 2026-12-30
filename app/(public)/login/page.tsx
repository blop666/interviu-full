"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Form, Input, InputGroup, Label, Modal, Separator, TextField } from "@heroui/react";
import { Eye, EyeClosed, UserCircle, WarningTriangle } from "iconoir-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useDemoLogin, useLogin } from "@/hooks/use-auth";

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/home";
  return raw;
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoPassword, setDemoPassword] = useState("");
  const [showDemoPassword, setShowDemoPassword] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);

  const login = useLogin();
  const demoLogin = useDemoLogin();
  const isBusy = login.isPending || demoLogin.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg("Email dan kata sandi wajib diisi.");
      return;
    }
    try {
      await login.mutateAsync({ email: email.trim(), password });
      router.push(nextPath);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Email atau kata sandi salah."
      );
    }
  };

  const handleDemo = async () => {
    setDemoPassword("");
    setShowDemoPassword(false);
    setDemoError(null);
    setDemoOpen(true);
  };

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoPassword) {
      setDemoError("Kata sandi demo wajib diisi.");
      return;
    }
    setDemoError(null);
    try {
      await demoLogin.mutateAsync({ password: demoPassword });
      setDemoOpen(false);
      router.push("/home");
    } catch (err) {
      setDemoError(
        err instanceof Error ? err.message : "Akun demo sedang tidak tersedia.",
      );
    }
  };

  return (
    <AuthShell
      title="Masuk ke InterviU"
      subtitle="Lanjutkan latihan wawancara kerja bahasa asing Anda dengan tenang."
      logoSrc="/landing/assets/interviu-logo.png"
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
            Email
          </Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            disabled={isBusy}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-on-surface)]"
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
              placeholder="Masukkan kata sandi"
              disabled={isBusy}
              className="w-full border-0 bg-transparent px-3.5 py-2.5 text-sm text-[var(--color-on-surface)]"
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

        <Button
          type="submit"
          variant="primary"
          isDisabled={isBusy}
          className="min-h-[44px] w-full rounded-full bg-[var(--color-primary)] text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]"
        >
          {login.isPending ? "Memproses..." : "Masuk"}
        </Button>
      </Form>

      <div className="my-5 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-[var(--color-secondary)]">atau</span>
        <Separator className="flex-1" />
      </div>

      <div className="flex flex-col gap-2.5">
        <Button
          type="button"
          variant="outline"
          onPress={handleDemo}
          isDisabled={isBusy}
          className="min-h-[44px] w-full rounded-full border-[var(--color-border)] text-sm font-medium text-[var(--color-on-surface)]"
        >
          <UserCircle className="h-4 w-4" aria-hidden="true" />
          {demoLogin.isPending ? "Membuka Sandbox..." : "Coba Akun Demo Juri"}
        </Button>
      </div>

      <p className="mt-5 text-center text-sm text-[var(--color-secondary)]">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-medium text-[var(--color-primary)] underline-offset-4 hover:underline"
        >
          Daftar sekarang
         </Link>
       </p>

       <Modal
         isOpen={demoOpen}
         onOpenChange={(open) => {
           setDemoOpen(open);
           if (!open) setDemoError(null);
         }}
       >
         <Modal.Backdrop>
           <Modal.Container>
             <Modal.Dialog className="mx-4 max-w-md card-flat p-6">
               <Modal.CloseTrigger />
               <Form onSubmit={handleDemoSubmit}>
                 <Modal.Header>
                   <Modal.Heading className="font-serif-display text-xl text-[var(--color-on-surface)]">
                     Sesi demo juri
                   </Modal.Heading>
                 </Modal.Header>
                 <Modal.Body className="mt-3 space-y-3">
                   <p className="text-sm leading-relaxed text-[var(--color-secondary)]">
                     Masukkan kata sandi untuk membuka sandbox demo.
                   </p>
                   <TextField isRequired>
                     <Label className="text-sm font-medium text-[var(--color-on-surface)]">
                       Kata sandi demo
                     </Label>
                     <InputGroup className="mt-1.5 flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pr-1.5">
                       <Input
                         type={showDemoPassword ? "text" : "password"}
                         value={demoPassword}
                         onChange={(e) => setDemoPassword(e.target.value)}
                         placeholder="Masukkan kata sandi demo"
                         autoFocus
                         disabled={demoLogin.isPending}
                         aria-invalid={Boolean(demoError)}
                         className="w-full border-0 bg-transparent px-3.5 py-2.5 text-sm text-[var(--color-on-surface)]"
                       />
                       <button
                         type="button"
                         onClick={() => setShowDemoPassword((prev) => !prev)}
                         aria-label={showDemoPassword ? "Sembunyikan kata sandi demo" : "Tampilkan kata sandi demo"}
                         className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)]"
                       >
                         {showDemoPassword ? (
                           <EyeClosed className="h-4 w-4" />
                         ) : (
                           <Eye className="h-4 w-4" />
                         )}
                       </button>
                     </InputGroup>
                   </TextField>
                   {demoError && (
                     <p role="alert" className="text-xs font-medium text-red-700">
                       {demoError}
                     </p>
                   )}
                 </Modal.Body>
                 <Modal.Footer className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                   <Button
                     type="button"
                     variant="tertiary"
                     onPress={() => setDemoOpen(false)}
                     isDisabled={demoLogin.isPending}
                     className="min-h-[44px] rounded-full"
                   >
                     Batal
                   </Button>
                   <Button
                     type="submit"
                     variant="primary"
                     isDisabled={demoLogin.isPending}
                     className="min-h-[44px] rounded-full bg-[var(--color-primary)] text-white"
                   >
                     {demoLogin.isPending ? "Memverifikasi..." : "Masuk ke sesi demo"}
                   </Button>
                 </Modal.Footer>
               </Form>
             </Modal.Dialog>
           </Modal.Container>
         </Modal.Backdrop>
       </Modal>
     </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
