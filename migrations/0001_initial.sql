-- QuickLink initial schema migration
-- Run this against your Postgres database to create the required tables

CREATE TABLE IF NOT EXISTS "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text,
	"email" text NOT NULL,
	"email_verified" timestamp with time zone,
	"image" text,
	"password" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);

CREATE TABLE IF NOT EXISTS "links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"original_url" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "links_slug_unique" UNIQUE("slug")
);

CREATE TABLE IF NOT EXISTS "clicks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"link_id" uuid NOT NULL,
	"clicked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_address" text,
	"user_agent" text
);

ALTER TABLE "links" ADD CONSTRAINT "links_user_id_users_id_fk"
  FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "clicks" ADD CONSTRAINT "clicks_link_id_links_id_fk"
  FOREIGN KEY ("link_id") REFERENCES "links"("id") ON DELETE cascade ON UPDATE no action;

CREATE INDEX IF NOT EXISTS "links_slug_idx" ON "links" ("slug");
CREATE INDEX IF NOT EXISTS "links_user_id_idx" ON "links" ("user_id");
CREATE INDEX IF NOT EXISTS "clicks_link_id_idx" ON "clicks" ("link_id");
CREATE INDEX IF NOT EXISTS "clicks_clicked_at_idx" ON "clicks" ("clicked_at");
