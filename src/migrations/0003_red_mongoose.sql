DO $$ BEGIN
 CREATE TYPE "news_category" AS ENUM('forex', 'tech', 'crypto', 'mercados', 'materias');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "news" ADD COLUMN "category" "news_category" NOT NULL;