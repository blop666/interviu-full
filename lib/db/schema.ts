import { sql } from "drizzle-orm";
import type { CareerSuggestionsDTO } from "@/types/career";
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ *
 * Tipe enum (disimpan sebagai varchar + check constraint di level aplikasi) *
 * ------------------------------------------------------------------ */

export type UserRole = "LEARNER" | "DEMO_JUDGE" | "ADMIN";
export type ConsentStatus = "pending" | "granted" | "revoked";
export type DocumentKind = "cv" | "supporting";
export type DocumentSourceType = "pdf" | "docx" | "txt" | "paste";
export type DocumentStatus = "uploaded" | "extracting" | "extracted" | "failed";
export type TargetLang = "en-US" | "de-DE" | "ja-JP";
export type SessionMode = "practice" | "simulation";
export type SessionStatus =
  | "draft"
  | "in_progress"
  | "completed"
  | "partial"
  | "abandoned";
export type JobSourceType = "paste" | "url";
export type JobStatus = "pending" | "fetched" | "failed";
export type DetectedLanguage = "en" | "de" | "ja" | "id" | "other";
export type EvaluationStatus = "pending" | "evaluating" | "ready" | "failed";
export type CorrectionStatus = "verified" | "dropped" | "reported";
export type NoteCategory =
  | "grammar"
  | "vocabulary"
  | "register"
  | "pronunciation"
  | "content";
export type PronunciationMetricStatus = "available" | "not_available";
export type AiRunStatus = "success" | "error" | "invalid_output";
export type AnswerInputMode = "text" | "voice";
export type DeliveryTone = "warm" | "neutral" | "probing" | "closing";
export type InterviewLevel = "beginner" | "intermediate" | "advanced";

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

/* ------------------------------------------------------------------ *
 * 1. users                                                           *
 * ------------------------------------------------------------------ */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 254 }).notNull(),
    name: varchar("name", { length: 80 }).notNull(),
    /** Format: scrypt$saltB64$hashB64. Null untuk akun OAuth. */
    passwordHash: text("password_hash"),
    role: varchar("role", { length: 20 }).notNull().default("LEARNER"),
    preferredUiLang: varchar("preferred_ui_lang", { length: 5 })
      .notNull()
      .default("id"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

/* ------------------------------------------------------------------ *
 * 2. consents                                                        *
 * ------------------------------------------------------------------ */

export const consents = pgTable(
  "consents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    version: varchar("version", { length: 30 }).notNull(),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    grantedAt: timestamp("granted_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("consents_user_granted_idx").on(table.userId, table.grantedAt),
    index("consents_user_status_idx").on(table.userId, table.status),
  ],
);

/* ------------------------------------------------------------------ *
 * 3. auth_sessions                                                    *
 * ------------------------------------------------------------------ */

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** SHA-256(token sesi). Token mentah tidak pernah disimpan. */
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("auth_sessions_token_hash_unique").on(table.tokenHash),
    index("auth_sessions_user_idx").on(table.userId),
    index("auth_sessions_expires_idx").on(table.expiresAt),
  ],
);

/* ------------------------------------------------------------------ *
 * 4. documents (hanya teks, tanpa berkas biner)                      *
 * ------------------------------------------------------------------ */

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id"),
    kind: varchar("kind", { length: 20 }).notNull().default("cv"),
    title: varchar("title", { length: 120 }).notNull(),
    sourceType: varchar("source_type", { length: 10 }).notNull(),
    extractedText: text("extracted_text").notNull(),
    charCount: integer("char_count").notNull().default(0),
    status: varchar("status", { length: 20 }).notNull().default("extracted"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("documents_user_created_idx").on(table.userId, table.createdAt),
    index("documents_session_idx").on(table.sessionId),
    index("documents_user_kind_session_idx").on(
      table.userId,
      table.kind,
      table.sessionId,
    ),
  ],
);

/* ------------------------------------------------------------------ *
 * 5. job_postings                                                     *
 * ------------------------------------------------------------------ */

export const jobPostings = pgTable(
  "job_postings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id"),
    sourceType: varchar("source_type", { length: 10 }).notNull(),
    sourceUrl: text("source_url"),
    rawText: text("raw_text").notNull(),
    roleTitle: varchar("role_title", { length: 160 }).notNull(),
    companyName: varchar("company_name", { length: 120 }),
    detectedLanguage: varchar("detected_language", { length: 10 })
      .notNull()
      .default("other"),
    suggestedTargetLang: varchar("suggested_target_lang", { length: 10 }),
    requirements: jsonb("requirements_json")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    niceToHave: jsonb("nice_to_have_json")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("job_postings_user_created_idx").on(table.userId, table.createdAt),
    index("job_postings_session_idx").on(table.sessionId),
  ],
);

/* ------------------------------------------------------------------ *
 * 6. profiles                                                         *
 * ------------------------------------------------------------------ */

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sourceDocumentId: uuid("source_document_id").references(() => documents.id, {
      onDelete: "set null",
    }),
    headline: varchar("headline", { length: 140 }),
    summary: text("summary"),
    skills: jsonb("skills_json")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    experiences: jsonb("experiences_json")
      .$type<
        Array<{
          role: string;
          organization: string | null;
          period: string | null;
          highlights: string[];
        }>
      >()
      .notNull()
      .default(sql`'[]'::jsonb`),
    education: jsonb("education_json")
      .$type<
        Array<{
          institution: string;
          degreeOrMajor: string | null;
          period: string | null;
        }>
      >()
      .notNull()
      .default(sql`'[]'::jsonb`),
    languages: jsonb("languages_json")
      .$type<Array<{ name: string; selfLevel: string | null }>>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    defaultTargetLang: varchar("default_target_lang", { length: 10 })
      .notNull()
      .default("en-US"),
    defaultMode: varchar("default_mode", { length: 20 })
      .notNull()
      .default("practice"),
    isConfirmed: boolean("is_confirmed").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [uniqueIndex("profiles_user_unique").on(table.userId)],
);

/* ------------------------------------------------------------------ *
 * 7.5. career_suggestions (hasil arah karier aktif per profil)          *
 * ------------------------------------------------------------------ */

export const careerSuggestions = pgTable(
  "career_suggestions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    result: jsonb("result_json").$type<CareerSuggestionsDTO>().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("career_suggestions_profile_unique").on(table.profileId),
    index("career_suggestions_user_updated_idx").on(table.userId, table.updatedAt),
  ],
);

/* ------------------------------------------------------------------ *
 * 7. language_notes (memori kelemahan lintas sesi)                    *
 * ------------------------------------------------------------------ */

export const languageNotes = pgTable(
  "language_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetLang: varchar("target_lang", { length: 10 }).notNull(),
    category: varchar("category", { length: 30 }).notNull(),
    pattern: varchar("pattern", { length: 200 }).notNull(),
    /** Penjelasan berbahasa Indonesia. */
    explanationId: text("explanation_id"),
    frequency: integer("frequency").notNull().default(1),
    isActive: boolean("is_active").notNull().default(true),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("language_notes_user_lang_active_idx").on(
      table.userId,
      table.targetLang,
      table.isActive,
    ),
    index("language_notes_user_created_idx").on(table.userId, table.createdAt),
  ],
);

/* ------------------------------------------------------------------ *
 * 8. sessions                                                         *
 * ------------------------------------------------------------------ */

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetLang: varchar("target_lang", { length: 10 }).notNull().default("en-US"),
    level: varchar("level", { length: 20 }).notNull().default("intermediate"),
    mode: varchar("mode", { length: 20 }).notNull().default("practice"),
    status: varchar("status", { length: 20 }).notNull().default("draft"),
    currentTurn: integer("current_turn").notNull().default(0),
    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "set null",
    }),
    jobPostingId: uuid("job_posting_id").references(() => jobPostings.id, {
      onDelete: "set null",
    }),
    profileId: uuid("profile_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    /** Rencana 6 topik hasil LLM (diurutkan adaptif, bobot per slot). */
    plan: jsonb("plan_json").$type<SessionPlanPayload>(),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("sessions_user_created_idx").on(table.userId, table.createdAt),
    index("sessions_user_status_idx").on(table.userId, table.status),
    index("sessions_user_activity_idx").on(table.userId, table.lastActivityAt),
  ],
);

export type SessionPlanPayload = {
  topics: Array<{
    slot: number;
    title: string;
    weight: number;
    focus: string;
  }>;
  matchSummary: {
    level: string;
    matchedSkills: string[];
    gaps: string[];
    note: string;
  };
  decisionTrace: {
    cvFactsUsed: string[];
    jobRequirementsUsed: string[];
    languageNotesApplied: string[];
    rationaleId: string;
  };
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
  planSource?: "llm" | "fallback";
  /**
   * ISO timestamp saat rencana disusun (LLM atau cadangan).
   *
   * Dipakai untuk memutuskan apakah rencana masih boleh dipakai ulang:
   * `sessions.updated_at` berubah setiap kali baris sesi disentuh, jadi
   * tidak bisa dipakai sebagai penanda waktu penyusunan rencana.
   */
  generatedAt?: string;
  /** ISO timestamp saat rencana dipakai ulang dari sesi lain. */
  reusedAt?: string;
};

/* ------------------------------------------------------------------ *
 * 9. turns                                                            *
 * ------------------------------------------------------------------ */

export const turns = pgTable(
  "turns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    turnNumber: integer("turn_number").notNull(),
    topicTitle: varchar("topic_title", { length: 160 }).notNull(),
    topicWeight: numeric("topic_weight", { precision: 5, scale: 4 }).notNull(),
    questionText: text("question_text").notNull(),
    isFollowUp: boolean("is_follow_up").notNull().default(false),
    deliveryTone: varchar("delivery_tone", { length: 20 })
      .notNull()
      .default("neutral"),
    decisionNote: text("decision_note"),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("turns_session_turn_unique").on(
      table.sessionId,
      table.turnNumber,
    ),
    index("turns_session_idx").on(table.sessionId),
  ],
);

/* ------------------------------------------------------------------ *
 * 10. answers                                                         *
 * ------------------------------------------------------------------ */

export const answers = pgTable(
  "answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    turnId: uuid("turn_id")
      .notNull()
      .references(() => turns.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    answerText: text("answer_text").notNull(),
    charCount: integer("char_count").notNull().default(0),
    inputMode: varchar("input_mode", { length: 10 }).notNull().default("text"),
    idempotencyKey: varchar("idempotency_key", { length: 80 }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("answers_session_turn_unique").on(table.sessionId, table.turnId),
    uniqueIndex("answers_user_idempotency_unique").on(
      table.userId,
      table.idempotencyKey,
    ),
    index("answers_user_created_idx").on(table.userId, table.createdAt),
  ],
);

/* ------------------------------------------------------------------ *
 * 11. evaluations                                                     *
 * ------------------------------------------------------------------ */

export const evaluations = pgTable(
  "evaluations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    answerId: uuid("answer_id")
      .notNull()
      .references(() => answers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    contentScore: integer("content_score"),
    contentAspects: jsonb("content_aspects_json")
      .$type<Record<string, number>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    contentFeedback: text("content_feedback"),
    languageScore: integer("language_score"),
    languageAspects: jsonb("language_aspects_json")
      .$type<Record<string, number>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    errorCode: varchar("error_code", { length: 50 }),
    model: varchar("model", { length: 80 }).notNull().default(""),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("evaluations_answer_unique").on(table.answerId),
    index("evaluations_session_idx").on(table.sessionId),
    index("evaluations_status_idx").on(table.status),
  ],
);

/* ------------------------------------------------------------------ *
 * 12. corrections                                                     *
 * ------------------------------------------------------------------ */

export const corrections = pgTable(
  "corrections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    evaluationId: uuid("evaluation_id")
      .notNull()
      .references(() => evaluations.id, { onDelete: "cascade" }),
    answerId: uuid("answer_id")
      .notNull()
      .references(() => answers.id, { onDelete: "cascade" }),
    category: varchar("category", { length: 30 }).notNull(),
    /** Kutipan dari jawaban asli — diverifikasi di lib/verification/quote.ts. */
    originalQuote: text("original_quote").notNull(),
    /** Saran perbaikan dalam bahasa target. */
    suggestedFix: text("suggested_fix").notNull(),
    /** Penjelasan dalam Bahasa Indonesia. */
    explanationId: text("explanation_id").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("dropped"),
    reportReason: text("report_reason"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("corrections_evaluation_idx").on(table.evaluationId),
    index("corrections_answer_idx").on(table.answerId),
    index("corrections_evaluation_status_idx").on(
      table.evaluationId,
      table.status,
    ),
  ],
);

/* ------------------------------------------------------------------ *
 * 13. pronunciation_results (hanya en-US)                             *
 * ------------------------------------------------------------------ */

export const pronunciationResults = pgTable(
  "pronunciation_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /**
     * Jawaban yang terkait.
     *
     * Nullable karena penilaian pengucapan dilakukan **sebelum** jawaban
     * dikirim: saat transkrip dibuat, baris `answers` belum ada. Baris
     * ditautkan lewat `(session_id, turn_number)` dan `answer_id` diisi
     * belakangan saat jawaban dikirim.
     */
    answerId: uuid("answer_id")
      .references(() => answers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    turnNumber: integer("turn_number").notNull(),
    provider: varchar("provider", { length: 30 }).notNull(),
    locale: varchar("locale", { length: 10 }).notNull(),
    targetLang: varchar("target_lang", { length: 10 }).notNull().default("en-US"),
    overallScore: numeric("overall_score", { precision: 5, scale: 2 }),
    accuracyScore: numeric("accuracy_score", { precision: 5, scale: 2 }),
    fluencyScore: numeric("fluency_score", { precision: 5, scale: 2 }),
    completenessScore: numeric("completeness_score", { precision: 5, scale: 2 }),
    prosodyScore: numeric("prosody_score", { precision: 5, scale: 2 }),
    words: jsonb("words_json")
      .$type<Array<{ word: string; score: number; errorType?: string }>>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    status: varchar("status", { length: 20 }).notNull().default("not_available"),
    /**
     * Status metrik prosodi: `available` | `not_available`.
     *
     * `de-DE` dan `ja-JP` **tidak punya** penilaian prosodi, jadi nilainya
     * `not_available` - bukan `0` (BR-SPCH-001).
     */
    prosodyStatus: varchar("prosody_status", { length: 20 })
      .notNull()
      .default("not_available"),
    createdAt: createdAt(),
  },
  (table) => [
    index("pronunciation_results_answer_idx").on(table.answerId),
    index("pronunciation_results_session_turn_idx").on(
      table.sessionId,
      table.turnNumber,
    ),
    index("pronunciation_results_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
  ],
);

/* ------------------------------------------------------------------ *
 * 14. reports                                                         *
 * ------------------------------------------------------------------ */

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    isPartial: boolean("is_partial").notNull().default(false),
    contentScore: integer("content_score"),
    languageScore: integer("language_score"),
    overallScore: numeric("overall_score", { precision: 5, scale: 2 }),
    /** Ringkasan Bahasa Indonesia hasil Penyusun Laporan. */
    summaryId: text("summary_id"),
    topPriorities: jsonb("top_priorities_json")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    decisionTrace: jsonb("decision_trace")
      .$type<{
        turnsEvaluated: number;
        verifiedCorrectionsCount: number;
        droppedCorrectionsCount: number;
        notesUpdatedCount: number;
      }>()
      .notNull()
      .default(
        sql`'{"turnsEvaluated":0,"verifiedCorrectionsCount":0,"droppedCorrectionsCount":0,"notesUpdatedCount":0}'::jsonb`,
      ),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("reports_session_unique").on(table.sessionId),
    index("reports_user_created_idx").on(table.userId, table.createdAt),
  ],
);

/* ------------------------------------------------------------------ *
 * 15. ai_runs (metadata saja — tanpa isi CV/jawaban)                 *
 * ------------------------------------------------------------------ */

export const aiRuns = pgTable(
  "ai_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    sessionId: uuid("session_id").references(() => sessions.id, {
      onDelete: "set null",
    }),
    component: varchar("component", { length: 40 }).notNull(),
    provider: varchar("provider", { length: 30 }).notNull(),
    model: varchar("model", { length: 80 }).notNull(),
    tokensIn: integer("tokens_in").notNull().default(0),
    tokensOut: integer("tokens_out").notNull().default(0),
    latencyMs: integer("latency_ms").notNull().default(0),
    status: varchar("status", { length: 20 }).notNull(),
    errorCode: varchar("error_code", { length: 50 }),
    createdAt: createdAt(),
  },
  (table) => [
    index("ai_runs_created_idx").on(table.createdAt),
    index("ai_runs_component_status_idx").on(table.component, table.status),
    index("ai_runs_user_created_idx").on(table.userId, table.createdAt),
  ],
);

/* ------------------------------------------------------------------ *
 * 16. usage_counters (per pengguna + global)                          *
 * ------------------------------------------------------------------ */

export const usageCounters = pgTable(
  "usage_counters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Null untuk counter global. */
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    /** userId untuk baris per pengguna, "global" untuk baris global. */
    scopeKey: varchar("scope_key", { length: 80 }).notNull(),
    dateWib: varchar("date_wib", { length: 10 }).notNull(),
    sessionsCount: integer("sessions_count").notNull().default(0),
    aiCallsCount: integer("ai_calls_count").notNull().default(0),
    speechSeconds: integer("speech_seconds").notNull().default(0),
    tokensCount: integer("tokens_count").notNull().default(0),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("usage_counters_scope_date_unique").on(
      table.scopeKey,
      table.dateWib,
    ),
    index("usage_counters_user_idx").on(table.userId),
  ],
);

/* ------------------------------------------------------------------ *
 * 17. audit_events (immutable, payload redacted)                      *
 * ------------------------------------------------------------------ */

export const auditEvents = pgTable(
  "audit_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: uuid("actor_id").references(() => users.id, {
      onDelete: "set null",
    }),
    action: varchar("action", { length: 60 }).notNull(),
    resourceType: varchar("resource_type", { length: 40 }).notNull(),
    resourceId: varchar("resource_id", { length: 64 }),
    metadata: jsonb("metadata_json")
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: createdAt(),
  },
  (table) => [
    index("audit_events_actor_created_idx").on(table.actorId, table.createdAt),
    index("audit_events_action_created_idx").on(table.action, table.createdAt),
  ],
);

/* ------------------------------------------------------------------ *
 * 18. rate_limit_buckets                                              *
 *     Penyimpanan rate limit berbasis PostgreSQL supaya konsisten   *
 *     antar instance serverless (bukan in-memory per instance).      *
 * ------------------------------------------------------------------ */

export const rateLimitBuckets = pgTable(
  "rate_limit_buckets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bucketKey: varchar("bucket_key", { length: 160 }).notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("rate_limit_buckets_key_window_unique").on(
      table.bucketKey,
      table.windowStart,
    ),
    index("rate_limit_buckets_expires_idx").on(table.expiresAt),
  ],
);

export const schema = {
  aiRuns,
  auditEvents,
  authSessions,
  consents,
  corrections,
  careerSuggestions,
  documents,
  evaluations,
  jobPostings,
  languageNotes,
  pronunciationResults,
  profiles,
  rateLimitBuckets,
  reports,
  sessions,
  turns,
  usageCounters,
  users,
};

export type UserRow = typeof users.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
export type ProfileRow = typeof profiles.$inferSelect;
export type CareerSuggestionsRow = typeof careerSuggestions.$inferSelect;
export type JobPostingRow = typeof jobPostings.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
export type LanguageNoteRow = typeof languageNotes.$inferSelect;
