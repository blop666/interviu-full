import { readFileSync, writeFileSync } from "node:fs";
import { config } from "dotenv";
config({ path: [".env.local", ".env"] });

const { transcribeSpeech } = await import("@/lib/providers/stt");
const { runStructuredJson } = await import("@/lib/providers/llm/gateway");
const { contentEvaluationSchema, languageEvaluationSchema } = await import(
  "@/lib/domain/evaluation"
);
const { buildEvalContentUser, EVAL_CONTENT_SYSTEM } = await import(
  "@/lib/prompts/eval-content"
);
const { buildEvalLanguageUser, EVAL_LANGUAGE_SYSTEM } = await import(
  "@/lib/prompts/eval-language"
);
const { buildGenerateReportUser, GENERATE_REPORT_SYSTEM } = await import(
  "@/lib/prompts/generate-report"
);
const { computeAspectScore } = await import("@/lib/scoring/calculator");
const { verifyQuoteInAnswer } = await import("@/lib/verification/quote");
const { sanitizeIndonesianText } = await import("@/lib/llm/sanitize");
const { SimplePdf } = await import("./test-pdf-full");
import { z } from "zod";

const reportSchema = z.object({
  summaryId: z.string().trim().min(1).max(600),
  topPriorities: z.array(z.string().trim().min(1).max(240)).min(1).max(5),
});

async function main() {
  console.log("===============================================================");
  console.log("   INTERVIU — EVALUASI REKAMAN SUARA NYATA & EXPORT KE PDF     ");
  console.log("===============================================================\n");

  const audioPath = "tests/fixtures/testing.mp4";
  console.log(`[1/4] Membaca file audio: ${audioPath}`);
  const audioBytes = new Uint8Array(readFileSync(audioPath));
  console.log(`      Ukuran file: ${(audioBytes.length / 1024).toFixed(1)} KB`);

  console.log("\n[2/4] Mengirim audio ke Groq Whisper (STT)...");
  const startedStt = Date.now();
  const sttResult = await transcribeSpeech({
    audio: audioBytes,
    mimeType: "audio/mp4",
    targetLang: "en-US",
  });
  console.log(`      Waktu transkripsi: ${Date.now() - startedStt} ms`);
  console.log(`      Keyakinan: ${(sttResult.confidence * 100).toFixed(1)}%`);
  console.log(`      Durasi audio: ${sttResult.durationSeconds.toFixed(1)} detik`);
  console.log(`\n  >> TRANSKRIP SUARA ASLI:`);
  console.log(`     "${sttResult.transcript}"\n`);

  // Konteks wawancara
  const questionText =
    "Could you briefly introduce yourself and tell me why you're interested in this role?";
  const topicTitle = "Perkenalan & Motivasi";
  const roleTitle = "Junior Software Engineer / IT Developer Intern";
  const candidateName = "Budi Lastiastono";
  const schoolName = "SMKN 1 Cibinong (Jurusan SIJA - Sistem Informasi Jaringan & Aplikasi)";

  console.log("[3/4] Menjalankan Evaluator AI (Jalur Isi + Jalur Bahasa)...");
  const startedEval = Date.now();

  const [content, language] = await Promise.all([
    runStructuredJson({
      component: "eval-content",
      system: EVAL_CONTENT_SYSTEM,
      user: buildEvalContentUser({
        targetLang: "en-US",
        questionText,
        answerText: sttResult.transcript,
        topicTitle,
      }),
      schema: contentEvaluationSchema,
      isMeaningful: (data) => data.feedback.trim().length > 0,
    }),
    runStructuredJson({
      component: "eval-language",
      system: EVAL_LANGUAGE_SYSTEM,
      user: buildEvalLanguageUser({
        targetLang: "en-US",
        questionText,
        answerText: sttResult.transcript,
      }),
      schema: languageEvaluationSchema,
      isMeaningful: (data) =>
        Object.values(data.aspects).some((val) => Number.isFinite(val)),
    }),
  ]);
  console.log(`      Evaluator selesai dalam ${Date.now() - startedEval} ms`);

  // Verifikasi kutipan koreksi grammar (BR-EVAL-004)
  const verifiedCorrections = language.corrections
    .map((c) => ({
      ...c,
      isVerified: verifyQuoteInAnswer(c.originalQuote, sttResult.transcript),
      explanationId: sanitizeIndonesianText(c.explanationId),
    }))
    .filter((c) => c.isVerified);

  // Perhitungan skor di kode (BR-EVAL-002)
  const contentScore = computeAspectScore(content.aspects);
  const languageScore = computeAspectScore(language.aspects);
  const overallScore = Math.round(contentScore * 0.5 + languageScore * 0.5);

  console.log("\n[4/4] Menyusun Kesimpulan & Rekomendasi Rapor...");
  const reportSummary = await runStructuredJson({
    component: "generate-report",
    system: GENERATE_REPORT_SYSTEM,
    user: buildGenerateReportUser({
      targetLang: "en-US",
      mode: "practice",
      isPartial: false,
      turns: [
        {
          turnNumber: 1,
          topicTitle,
          questionText,
          answerText: sttResult.transcript,
          contentScore,
          contentFeedback: content.feedback,
          languageScore,
          verifiedCorrections: verifiedCorrections.map((c) => ({
            category: c.category ?? "grammar",
            originalQuote: c.originalQuote,
            suggestedFix: c.suggestedFix,
            explanationId: c.explanationId,
          })),
        },
      ],
      contentScore,
      languageScore,
    }),
    schema: reportSchema,
    isMeaningful: (data) => data.summaryId.trim().length > 0,
  });

  console.log(`\n================== HASIL RAPOR EVALUASI ==================`);
  console.log(`Skor Keseluruhan : ${overallScore}/100`);
  console.log(`  - Jalur Isi    : ${contentScore}/100`);
  console.log(`  - Jalur Bahasa : ${languageScore}/100`);
  console.log(`\nMasukan Isi Jawaban:\n${content.feedback}`);
  console.log(`\nRingkasan Evaluator:\n${reportSummary.summaryId}`);
  console.log(`\nPrioritas Latihan:`);
  reportSummary.topPriorities.forEach((p, idx) => console.log(`  ${idx + 1}. ${p}`));

  console.log(`\nKoreksi Tata Bahasa Terverifikasi (${verifiedCorrections.length}):`);
  verifiedCorrections.forEach((c, idx) => {
    console.log(`  [${idx + 1}] Kutipan Asli : "${c.originalQuote}"`);
    console.log(`      Saran Benar  : "${c.suggestedFix}"`);
    console.log(`      Penjelasan   : ${c.explanationId}`);
  });

  // GENERATE PDF
  console.log("\n-----------------------------------------------------------");
  console.log("Menghasilkan file PDF...");

  const pdf = new SimplePdf();

  // Page 1: Header banner
  pdf.drawRect(45, 770, 505, 45, true, false, [0.08, 0.35, 0.72]);
  pdf.drawText("InterviU — Rapor Evaluasi Simulasi Wawancara", 60, 792, 15, true, false, [1, 1, 1]);
  pdf.drawText("Platform Latihan Wawancara Kerja Berbahasa Asing Siswa SMK & Fresh Graduate", 60, 778, 8, false, false, [0.85, 0.92, 1]);

  // Candidate info box
  pdf.drawRect(45, 680, 505, 75, true, true, [0.97, 0.98, 1], [0.8, 0.85, 0.95], 0.8);
  pdf.drawText("PROFIL SISWA & TARGET SESI", 55, 738, 9, true, false, [0.1, 0.3, 0.6]);
  pdf.drawText(`Nama Siswa    : ${candidateName}`, 55, 722, 9, false, false);
  pdf.drawText(`Asal Sekolah  : ${schoolName}`, 55, 708, 9, false, false);
  pdf.drawText(`Posisi Target : ${roleTitle}`, 55, 694, 9, false, false);
  pdf.drawText(`Bahasa & Mode : English (en-US) | Practice Mode | Tingkat Junior`, 300, 722, 9, false, false);
  pdf.drawText(`Metode Input  : Suara (Rekaman Asli - Audio MP4 / 31.8s)`, 300, 708, 9, false, false);
  pdf.drawText(`Tanggal Uji   : ${new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}`, 300, 694, 9, false, false);

  // Score Cards
  const cardY = 595;
  // Card 1: Overall
  pdf.drawRect(45, cardY, 155, 70, true, true, [0.93, 0.96, 1], [0.1, 0.4, 0.8], 1);
  pdf.drawText("SKOR KESELURUHAN", 55, cardY + 52, 8, true, false, [0.1, 0.35, 0.7]);
  pdf.drawText(`${overallScore}`, 55, cardY + 22, 28, true, false, [0.08, 0.3, 0.65]);
  pdf.drawText("/ 100", 115, cardY + 25, 12, false, false, [0.4, 0.4, 0.4]);
  pdf.drawText("Estimasi Kemampuan", 55, cardY + 10, 7, false, true, [0.35, 0.45, 0.55]);

  // Card 2: Content Score
  pdf.drawRect(210, cardY, 165, 70, true, true, [0.95, 0.99, 0.95], [0.2, 0.7, 0.3], 1);
  pdf.drawText("JALUR ISI (CONTENT)", 220, cardY + 52, 8, true, false, [0.15, 0.55, 0.25]);
  pdf.drawText(`${contentScore}`, 220, cardY + 22, 28, true, false, [0.15, 0.55, 0.25]);
  pdf.drawText("/ 100", 275, cardY + 25, 12, false, false, [0.4, 0.4, 0.4]);
  pdf.drawText("Relevansi & Fakta Riil SMK", 220, cardY + 10, 7, false, true, [0.35, 0.5, 0.35]);

  // Card 3: Language Score
  pdf.drawRect(385, cardY, 165, 70, true, true, [1, 0.97, 0.94], [0.9, 0.5, 0.2], 1);
  pdf.drawText("JALUR BAHASA (GRAMMAR)", 395, cardY + 52, 8, true, false, [0.75, 0.35, 0.1]);
  pdf.drawText(`${languageScore}`, 395, cardY + 22, 28, true, false, [0.75, 0.35, 0.1]);
  pdf.drawText("/ 100", 450, cardY + 25, 12, false, false, [0.4, 0.4, 0.4]);
  pdf.drawText("Tata Bahasa & Kosakata", 395, cardY + 10, 7, false, true, [0.55, 0.4, 0.3]);

  // Evaluator Summary Box
  let curY = cardY - 20;
  pdf.drawText("KESIMPULAN EVALUATOR", 45, curY, 10, true, false, [0.1, 0.1, 0.1]);
  pdf.drawLine(45, curY - 4, 550, curY - 4, [0.85, 0.85, 0.85], 0.8);
  curY -= 18;

  curY = pdf.drawWrapped(reportSummary.summaryId, 45, curY, 505, 13, 9, false, [0.15, 0.15, 0.15]);

  curY -= 15;
  pdf.drawText("PRIORITAS PERBAIKAN (LATIHAN BERIKUTNYA)", 45, curY, 10, true, false, [0.1, 0.1, 0.1]);
  pdf.drawLine(45, curY - 4, 550, curY - 4, [0.85, 0.85, 0.85], 0.8);
  curY -= 18;

  for (let i = 0; i < reportSummary.topPriorities.length; i++) {
    const prio = reportSummary.topPriorities[i];
    pdf.drawText(`[${i + 1}]`, 45, curY, 9, true, false, [0.1, 0.35, 0.7]);
    curY = pdf.drawWrapped(prio, 65, curY, 485, 13, 9, false, [0.2, 0.2, 0.2]);
    curY -= 4;
  }

  // Page 2: Detailed Turn Review with voice transcript
  pdf.addPage();
  curY = 790;
  pdf.drawText("DETAIL PERTANYAAN & JAWABAN SUARA ASLI", 45, curY, 12, true, false, [0.08, 0.35, 0.72]);
  pdf.drawLine(45, curY - 6, 550, curY - 6, [0.08, 0.35, 0.72], 1.5);
  curY -= 25;

  pdf.drawText("Pertanyaan Pewawancara (Giliran 1 — Topik: Perkenalan & Motivasi):", 45, curY, 9, true, false, [0.2, 0.2, 0.2]);
  curY -= 14;
  curY = pdf.drawWrapped(`"${questionText}"`, 55, curY, 495, 13, 9, false, true, [0.1, 0.25, 0.55]);

  curY -= 10;
  pdf.drawText("Transkripsi Suara Asli Siswa (Groq Whisper):", 45, curY, 9, true, false, [0.2, 0.2, 0.2]);
  curY -= 14;
  curY = pdf.drawWrapped(`"${sttResult.transcript}"`, 55, curY, 495, 13, 9, false, true, [0.15, 0.45, 0.2]);

  curY -= 12;
  pdf.drawText("Masukan Kualitas Isi (Content Feedback):", 45, curY, 9, true, false, [0.2, 0.2, 0.2]);
  curY -= 14;
  curY = pdf.drawWrapped(content.feedback, 55, curY, 495, 13, 9, false, false, [0.2, 0.2, 0.2]);

  curY -= 15;
  pdf.drawText(`Koreksi Tata Bahasa Terverifikasi (${verifiedCorrections.length} temuan):`, 45, curY, 10, true, false, [0.75, 0.2, 0.1]);
  pdf.drawLine(45, curY - 4, 550, curY - 4, [0.9, 0.8, 0.8], 0.8);
  curY -= 18;

  if (verifiedCorrections.length === 0) {
    curY = pdf.drawWrapped("Tidak ada kesalahan tata bahasa fatal yang terdeteksi pada ucapan ini.", 55, curY, 495, 13, 9, false, false);
  } else {
    for (const corr of verifiedCorrections) {
      if (curY < 120) {
        pdf.addPage();
        curY = 790;
      }
      pdf.drawRect(45, curY - 42, 505, 52, true, true, [1, 0.98, 0.98], [0.9, 0.7, 0.7], 0.6);
      pdf.drawText("Kutipan Aslimu :", 55, curY - 4, 8, true, false, [0.7, 0.2, 0.1]);
      pdf.drawText(`"${corr.originalQuote}"`, 140, curY - 4, 8, false, false, [0.3, 0.3, 0.3]);

      pdf.drawText("Saran Perbaikan :", 55, curY - 18, 8, true, false, [0.15, 0.55, 0.2]);
      pdf.drawText(`"${corr.suggestedFix}"`, 140, curY - 18, 8, true, false, [0.1, 0.45, 0.15]);

      pdf.drawText("Penjelasan      :", 55, curY - 32, 8, true, false, [0.2, 0.2, 0.2]);
      pdf.drawWrapped(corr.explanationId, 140, curY - 32, 400, 11, 8, false, [0.2, 0.2, 0.2]);

      curY -= 60;
    }
  }

  // Footer note / Disclaimer
  if (curY < 100) {
    pdf.addPage();
    curY = 790;
  }
  curY -= 20;
  pdf.drawRect(45, curY - 35, 505, 45, true, true, [0.96, 0.96, 0.96], [0.85, 0.85, 0.85], 0.6);
  pdf.drawText("Catatan Verifikasi & Privasi:", 55, curY - 3, 8, true, false, [0.3, 0.3, 0.3]);
  pdf.drawText("• Skor dihitung secara deterministik oleh modul algoritma kode (lib/scoring), bukan dari angka acak LLM.", 55, curY - 15, 7, false, false, [0.4, 0.4, 0.4]);
  pdf.drawText("• Koreksi tata bahasa telah lolos uji pencocokan kutipan kata asli (BR-EVAL-004) untuk mencegah halusinasi.", 55, curY - 25, 7, false, false, [0.4, 0.4, 0.4]);

  const outputPdfPath = "tests/fixtures/testing-report.pdf";
  const pdfBytes = pdf.build();
  writeFileSync(outputPdfPath, pdfBytes);
  console.log(`\nBERHASIL! File PDF telah dibuat di: ${outputPdfPath}`);
  console.log(`Ukuran file PDF: ${(pdfBytes.length / 1024).toFixed(1)} KB (${pdf.getPageCount()} halaman)`);
}

main().catch((err) => {
  console.error("Gagal mengevaluasi dan membuat PDF:", err);
  process.exit(1);
});
