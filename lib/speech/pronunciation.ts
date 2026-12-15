import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import { pronunciationResults } from "@/lib/db/schema";

/**
 * Tautkan hasil penilaian pengucapan dengan baris jawaban.
 *
 * Penilaian pengucapan terjadi **sebelum** jawaban dikirim (audio harus
 * dianalisis saat masih di tangan user), jadi saat baris
 * `pronunciation_results` dibuat, tabel `answers` belum punya baris yang
 * cocok - `answer_id` masih `NULL`.
 *
 *Begitu jawaban dikirim, baris itu ditautkan lewat
 * `(session_id, turn_number)`. Dengan begitu laporan sesi bisa
 * menampilkan nilai pengucapan tanpa perlu menyimpan audio (BR-SPCH-004).
 */
export async function linkPronunciationToAnswer(params: {
  sessionId: string;
  turnNumber: number;
  answerId: string;
}): Promise<void> {
  await db
    .update(pronunciationResults)
    .set({ answerId: params.answerId })
    .where(
      and(
        eq(pronunciationResults.sessionId, params.sessionId),
        eq(pronunciationResults.turnNumber, params.turnNumber),
        isNull(pronunciationResults.answerId),
      ),
    );
}
