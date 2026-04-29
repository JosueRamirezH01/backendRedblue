ALTER TABLE "divisas" DROP CONSTRAINT "divisas_created_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "divisas" DROP COLUMN IF EXISTS "created_by";