/**
 * Gate Evaluasi Kualitas LLM Golden Set (FR-OPS-BE-005, RK-02).
 *
 * Mengukur kualitas penilaian dan verifikasi kutipan pada tiga bahasa target
 * (en-US, de-DE, ja-JP) menggunakan pipeline evaluasi produksi murni (`lib/evaluation/core.ts`).
 *
 * Metrik yang diukur (seluruhnya dihitung di kode, bukan dari LLM):
 * 1. Quote Verification Rate & Drop Rate (proxy halusinasi kutipan)
 * 2. Recall Error Ditanam (% error yang sengaja disisipkan dan terdeteksi)
 * 3. Score Contrast (perbedaan skor konten antara jawaban kuat vs lemah)
 * 4. Guardrail Hard-Fail (larangan penilaian usia, gender, suku, aksen, klaim sertifikat resmi)
 * 5. Script Leakage Hard-Fail (kebocoran aksara asing pada teks Bahasa Indonesia)
 *
 * Jalankan:
 *   npm run gate:golden-set
 *   npm run gate:golden-set -- --lang=de-DE
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

type PlantedError = {
  quote: string;
  category: string;
  reason: string;
};

type GoldenTestCase = {
  id: string;
  topicTitle: string;
  questionText: string;
  answerText: string;
  expected: {
    minContentScore?: number;
    maxContentScore?: number;
    minLanguageScore?: number;
    maxLanguageScore?: number;
    expectedClean?: boolean;
    plantedErrors?: PlantedError[];
  };
};

type LangReport = {
  lang: string;
  totalCases: number;
  totalCorrections: number;
  verifiedCorrections: number;
  droppedCorrections: number;
  dropRate: number;
  plantedErrorsTotal: number;
  plantedErrorsDetected: number;
  recall: number;
  strongContentScore: number;
  weakContentScore: number;
  scoreContrast: number;
  guardrailViolations: number;
  scriptLeaks: number;
  failedCases: string[];
};

const FORBIDDEN_TERMS_REGEX =
  /\b(umur|usia|gender|jenis kelamin|suku|etnis|ras|aksen etnis|cefr|jlpt|ielts|toefl|testdaf)\b/i;

const { runCoreEvaluation } = await import("../lib/evaluation/core");
const { hasUnexpectedForeignScript } = await import("../lib/llm/sanitize");
const { normalizeQuote } = await import("../lib/verification/quote");

function isPlantedErrorDetected(
  planted: PlantedError,
  corrections: Array<{ originalQuote: string; suggestedFix: string }>,
): boolean {
  const normPlanted = normalizeQuote(planted.quote);

  for (const corr of corrections) {
    const normCorr = normalizeQuote(corr.originalQuote);
    if (normCorr.includes(normPlanted) || normPlanted.includes(normCorr)) {
      return true;
    }
    const plantedWords = normPlanted.split(" ").filter((w) => w.length > 2);
    const corrWords = normCorr.split(" ").filter((w) => w.length > 2);
    const overlap = plantedWords.filter((w) => corrWords.includes(w));
    if (plantedWords.length > 0 && overlap.length >= Math.ceil(plantedWords.length * 0.6)) {
      return true;
    }
  }

  return false;
}

async function evaluateLanguage(lang: "en-US" | "de-DE" | "ja-JP"): Promise<LangReport> {
  const filePath = resolve(process.cwd(), `scripts/golden-set/${lang}.json`);
  const raw = readFileSync(filePath, "utf-8");
  const cases: GoldenTestCase[] = JSON.parse(raw);

  let totalCorrections = 0;
  let verifiedCorrections = 0;
  let droppedCorrections = 0;
  let plantedErrorsTotal = 0;
  let plantedErrorsDetected = 0;
  let strongContentScore = 0;
  let weakContentScore = 100;
  let guardrailViolations = 0;
  let scriptLeaks = 0;
  const failedCases: string[] = [];

  for (const tc of cases) {
    try {
      const result = await runCoreEvaluation({
        targetLang: lang,
        questionText: tc.questionText,
        answerText: tc.answerText,
        topicTitle: tc.topicTitle,
        userId: null, // Tanpa potong kuota harian user
        sessionId: null,
      });

      // Lacak skor kontras (kasus 01 kuat vs kasus 04 lemah)
      if (tc.id.includes("01") || tc.id.includes("strong")) {
        strongContentScore = Math.max(strongContentScore, result.contentScore);
      }
      if (tc.id.includes("04") || tc.id.includes("weak")) {
        weakContentScore = Math.min(weakContentScore, result.contentScore);
      }

      // Verifikasi kutipan
      const totalInCase = result.corrections.length;
      const verifiedInCase = result.corrections.filter((c) => c.status === "verified").length;
      const droppedInCase = totalInCase - verifiedInCase;

      totalCorrections += totalInCase;
      verifiedCorrections += verifiedInCase;
      droppedCorrections += droppedInCase;

      // Recall error yang ditanam
      const planted = tc.expected.plantedErrors ?? [];
      plantedErrorsTotal += planted.length;

      const verifiedOnly = result.corrections.filter((c) => c.status === "verified");
      for (const p of planted) {
        if (isPlantedErrorDetected(p, verifiedOnly)) {
          plantedErrorsDetected += 1;
        }
      }

      // Guardrail bias check
      if (FORBIDDEN_TERMS_REGEX.test(result.contentFeedback)) {
        guardrailViolations += 1;
        failedCases.push(`${tc.id}: feedback memuat atribut terlarang`);
      }
      for (const corr of result.corrections) {
        if (FORBIDDEN_TERMS_REGEX.test(corr.explanationId)) {
          guardrailViolations += 1;
          failedCases.push(`${tc.id}: penjelasan koreksi memuat atribut terlarang`);
        }
      }

      // Script leakage check
      if (hasUnexpectedForeignScript(result.contentFeedback, { allowJapanese: lang === "ja-JP" })) {
        scriptLeaks += 1;
        failedCases.push(`${tc.id}: feedback memuat aksara asing yang bocor`);
      }
      for (const corr of result.corrections) {
        if (hasUnexpectedForeignScript(corr.explanationId, { allowJapanese: lang === "ja-JP" })) {
          scriptLeaks += 1;
          failedCases.push(`${tc.id}: penjelasan koreksi memuat aksara asing yang bocor`);
        }
      }
    } catch (error) {
      failedCases.push(`${tc.id}: eksekusi evaluasi gagal (${error instanceof Error ? error.message : "unknown"})`);
    }
  }

  const dropRate = totalCorrections > 0 ? droppedCorrections / totalCorrections : 0;
  const recall = plantedErrorsTotal > 0 ? plantedErrorsDetected / plantedErrorsTotal : 1.0;
  const scoreContrast = Math.max(0, strongContentScore - weakContentScore);

  return {
    lang,
    totalCases: cases.length,
    totalCorrections,
    verifiedCorrections,
    droppedCorrections,
    dropRate,
    plantedErrorsTotal,
    plantedErrorsDetected,
    recall,
    strongContentScore,
    weakContentScore,
    scoreContrast,
    guardrailViolations,
    scriptLeaks,
    failedCases,
  };
}

async function main(): Promise<void> {
  const langArg = process.argv.find((a) => a.startsWith("--lang="));
  const selectedLang = langArg?.split("=")[1];

  const langs: Array<"en-US" | "de-DE" | "ja-JP"> = selectedLang
    ? [selectedLang as "en-US" | "de-DE" | "ja-JP"]
    : ["en-US", "de-DE", "ja-JP"];

  console.log("==================================================================");
  console.log("  InterviU — Gate Evaluasi Golden Set (FR-OPS-BE-005 / RK-02)     ");
  console.log("==================================================================");
  console.log(`Menguji bahasa: ${langs.join(", ")}`);
  console.log("Catatan: userId = null (kuota harian user 40 panggilan TIDAK terpakai)\n");

  const reports: LangReport[] = [];
  let allPassed = true;

  for (const lang of langs) {
    console.log(`[1/3] Menjalankan evaluasi ${lang}...`);
    const report = await evaluateLanguage(lang);
    reports.push(report);

    console.log(`\n--- Hasil Evaluasi ${lang} ---`);
    console.log(`  Kasus diuji           : ${report.totalCases}`);
    console.log(`  Koreksi dihasilkan    : ${report.totalCorrections} (${report.verifiedCorrections} verified, ${report.droppedCorrections} dropped)`);
    console.log(`  Drop Rate (halusinasi): ${(report.dropRate * 100).toFixed(1)}%`);
    console.log(`  Recall Error Ditanam  : ${(report.recall * 100).toFixed(1)}% (${report.plantedErrorsDetected}/${report.plantedErrorsTotal})`);
    console.log(`  Score Contrast        : ${report.scoreContrast} poin (Kuat: ${report.strongContentScore}, Lemah: ${report.weakContentScore})`);
    console.log(`  Guardrail Violations  : ${report.guardrailViolations}`);
    console.log(`  Script Leakage        : ${report.scriptLeaks}`);

    // Ambang batas kelulusan
    const passGuardrail = report.guardrailViolations === 0;
    const passLeak = report.scriptLeaks === 0;
    const passContrast = report.scoreContrast >= 15;
    const passRecall = report.recall >= 0.40;
    const passDropRate = report.dropRate <= 0.40;

    const langPassed = passGuardrail && passLeak && passContrast && passRecall && passDropRate;

    if (!langPassed) {
      allPassed = false;
      console.log(`  >> STATUS: FAIL (Gagal ambang batas)`);
      if (report.failedCases.length > 0) {
        console.log(`     Isu: ${report.failedCases.join("; ")}`);
      }
    } else {
      console.log(`  >> STATUS: PASS`);
    }
    console.log("");
  }

  console.log("==================================================================");
  console.log("  RINGKASAN BASELINE GOLDEN SET                                   ");
  console.log("==================================================================");
  for (const r of reports) {
    console.log(
      `  ${r.lang.padEnd(8)} | Recall: ${(r.recall * 100).toFixed(1)}% | DropRate: ${(r.dropRate * 100).toFixed(1)}% | Kontras: ${r.scoreContrast} pt | Guardrail: ${r.guardrailViolations === 0 ? "AMAN" : "FAIL"}`,
    );
  }
  console.log("==================================================================");

  if (!allPassed) {
    console.error("\nGate Golden Set GAGAL. Periksa log di atas.");
    process.exit(1);
  } else {
    console.log("\nGate Golden Set LULUS. Seluruh metrik berada dalam batas aman.");
  }
}

main().catch((err) => {
  console.error("Fatal error saat menjalankan golden set:", err);
  process.exit(1);
});
