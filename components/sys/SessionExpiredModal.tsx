"use client";

import { useEffect, useState } from "react";
import { Button, Form, Input, Label, Modal, TextField } from "@heroui/react";
import { Lock } from "iconoir-react";
import { subscribeSystemEvent } from "@/lib/api-client";
import { useLogin } from "@/hooks/use-auth";

export function SessionExpiredModal() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const login = useLogin();

  useEffect(() => {
    return subscribeSystemEvent("auth:expired", () => {
      setErrorMsg(null);
      setOpen(true);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await login.mutateAsync({ email: email.trim(), password });
      setOpen(false);
      setPassword("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Email atau kata sandi salah."
      );
    }
  };

  return (
    <Modal isOpen={open} onOpenChange={setOpen}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="mx-4 max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <Modal.CloseTrigger />
            <Modal.Header className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
                <Lock className="h-5 w-5" />
              </div>
              <Modal.Heading className="font-serif-display text-xl text-[var(--color-on-surface)]">
                Sesi login berakhir
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body className="mt-3">
              <p className="mb-4 text-sm text-[var(--color-secondary)]">
                Masuk kembali untuk melanjutkan tanpa kehilangan draf jawaban yang sedang Anda ketik.
              </p>
              {errorMsg && (
                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}
              <Form onSubmit={handleSubmit} className="space-y-3">
                <TextField isRequired>
                  <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                    Email
                  </Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2.5 text-sm"
                  />
                </TextField>
                <TextField isRequired>
                  <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                    Kata sandi
                  </Label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2.5 text-sm"
                  />
                </TextField>
                <div className="mt-4 flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="tertiary"
                    onPress={() => setOpen(false)}
                    className="min-h-[44px] rounded-full"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isDisabled={login.isPending}
                    className="min-h-[44px] rounded-full bg-[var(--color-primary)] text-white"
                  >
                    {login.isPending ? "Memproses..." : "Masuk Kembali"}
                  </Button>
                </div>
              </Form>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
