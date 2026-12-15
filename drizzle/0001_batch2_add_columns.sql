ALTER TABLE "evaluations" ALTER COLUMN "model" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "evaluations" ALTER COLUMN "status" SET DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "decision_trace" SET DEFAULT '{"turnsEvaluated":0,"verifiedCorrectionsCount":0,"droppedCorrectionsCount":0,"notesUpdatedCount":0}'::jsonb;--> statement-breakpoint
ALTER TABLE "corrections" ADD COLUMN "original_quote" text NOT NULL;--> statement-breakpoint
ALTER TABLE "corrections" ADD COLUMN "suggested_fix" text NOT NULL;--> statement-breakpoint
ALTER TABLE "corrections" ADD COLUMN "explanation_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "corrections" ADD COLUMN "report_reason" text;--> statement-breakpoint
ALTER TABLE "evaluations" ADD COLUMN "session_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "evaluations" ADD COLUMN "content_aspects_json" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "evaluations" ADD COLUMN "content_feedback" text;--> statement-breakpoint
ALTER TABLE "evaluations" ADD COLUMN "language_aspects_json" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "evaluations" ADD COLUMN "error_code" varchar(50);--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "user_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "is_partial" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "summary_id" text;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "top_priorities_json" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "level" varchar(20) DEFAULT 'intermediate' NOT NULL;--> statement-breakpoint
ALTER TABLE "turns" ADD COLUMN "is_follow_up" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "turns" ADD COLUMN "decision_note" text;--> statement-breakpoint
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "corrections_evaluation_status_idx" ON "corrections" USING btree ("evaluation_id","status");--> statement-breakpoint
CREATE INDEX "evaluations_session_idx" ON "evaluations" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "evaluations_status_idx" ON "evaluations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "reports_user_created_idx" ON "reports" USING btree ("user_id","created_at");