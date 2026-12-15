ALTER TABLE "pronunciation_results" ALTER COLUMN "answer_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "pronunciation_results" ADD COLUMN "session_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "pronunciation_results" ADD COLUMN "user_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "pronunciation_results" ADD COLUMN "turn_number" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "pronunciation_results" ADD COLUMN "target_lang" varchar(10) DEFAULT 'en-US' NOT NULL;--> statement-breakpoint
ALTER TABLE "pronunciation_results" ADD COLUMN "prosody_status" varchar(20) DEFAULT 'not_available' NOT NULL;--> statement-breakpoint
ALTER TABLE "pronunciation_results" ADD CONSTRAINT "pronunciation_results_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pronunciation_results" ADD CONSTRAINT "pronunciation_results_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pronunciation_results_session_turn_idx" ON "pronunciation_results" USING btree ("session_id","turn_number");--> statement-breakpoint
CREATE INDEX "pronunciation_results_user_created_idx" ON "pronunciation_results" USING btree ("user_id","created_at");