ALTER TABLE "adverts" RENAME COLUMN "is_public" TO "is_featured";--> statement-breakpoint
ALTER TABLE "adverts" ALTER COLUMN "is_featured" SET DEFAULT false;