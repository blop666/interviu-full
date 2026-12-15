import { destroySession, requireAuth } from "@/lib/auth/session";
import { deleteAccountSchema } from "@/lib/domain/settings";
import { handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { purgeUserAccount } from "@/lib/privacy/purge";
import type { AccountDeleteResponse } from "@/types/settings";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * API-SET-004 - hard delete akun beserta seluruh data pribadi.
 *
 * Wajib konfirmasi teks persis `"HAPUS"` (VR-SET-002) supaya tidak ada
 * penghapusan karena klik tidak sengaja.
 *
 * `DEMO_JUDGE` tidak boleh menghapus akun (pakai `POST /api/demo/reset`).
 */
export async function DELETE(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ roles: ["LEARNER"] });

    // Body wajib berisi konfirmasi. Bila body bukan JSON valid ->
    // VALIDATION_ERROR (dicek sebelum penghapusan apa pun).
    await parseJsonBody(request, deleteAccountSchema);

    // Audit ditulis di dalam `purgeUserAccount` (satu sumber kebenaran):
    // `actor_id` = NULL & metadata redacted, jadi jejaknya tetap ada
    // tanpa terhubung ke orangnya.
    await purgeUserAccount(user.id);

    // Cookie sesi ikut dihapus supaya akses berikutnya 401.
    await destroySession();

    const response: AccountDeleteResponse = { deleted: true };
    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
