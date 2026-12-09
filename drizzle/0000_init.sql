CREATE TABLE "paste_views" (
	"paste_id" uuid NOT NULL,
	"visitor_hash" "bytea" NOT NULL,
	"first_viewed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "paste_views_pkey" PRIMARY KEY("paste_id","visitor_hash"),
	CONSTRAINT "paste_views_visitor_hash_length" CHECK (octet_length("paste_views"."visitor_hash") = 32)
);
--> statement-breakpoint
CREATE TABLE "pastes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(32) NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"max_views" integer,
	CONSTRAINT "pastes_content_not_empty" CHECK (length(btrim("pastes"."content")) > 0),
	CONSTRAINT "pastes_content_size_limit" CHECK (octet_length("pastes"."content") <= 102400),
	CONSTRAINT "pastes_max_views_positive" CHECK ("pastes"."max_views" IS NULL OR "pastes"."max_views" > 0),
	CONSTRAINT "pastes_expiry_after_creation" CHECK ("pastes"."expires_at" IS NULL OR "pastes"."expires_at" > "pastes"."created_at")
);
--> statement-breakpoint
ALTER TABLE "paste_views" ADD CONSTRAINT "paste_views_paste_id_pastes_id_fk" FOREIGN KEY ("paste_id") REFERENCES "public"."pastes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "pastes_slug_unique" ON "pastes" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "pastes_expires_at_idx" ON "pastes" USING btree ("expires_at") WHERE "pastes"."expires_at" IS NOT NULL;