DROP INDEX "answers_evaluation_status_idx";--> statement-breakpoint
ALTER TABLE "answers" DROP COLUMN "evaluation_status";--> statement-breakpoint
ALTER TABLE "corrections" DROP COLUMN "original_text";--> statement-breakpoint
ALTER TABLE "corrections" DROP COLUMN "corrected_text";--> statement-breakpoint
ALTER TABLE "corrections" DROP COLUMN "quote_text";--> statement-breakpoint
ALTER TABLE "evaluations" DROP COLUMN "aspect_scores";--> statement-breakpoint
ALTER TABLE "evaluations" DROP COLUMN "strengths_json";--> statement-breakpoint
ALTER TABLE "evaluations" DROP COLUMN "improvements_json";--> statement-breakpoint
ALTER TABLE "evaluations" DROP COLUMN "prosody_status";--> statement-breakpoint
ALTER TABLE "reports" DROP COLUMN "summary";