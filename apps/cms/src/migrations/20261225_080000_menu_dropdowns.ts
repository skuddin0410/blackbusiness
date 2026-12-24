import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_navigation_items_feature" AS ENUM('article', 'issue', 'none');
  CREATE TABLE "navigation_items_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_items_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL
  );
  
  ALTER TABLE "navigation_items" ADD COLUMN "feature" "enum_navigation_items_feature" DEFAULT 'article';
  ALTER TABLE "navigation_items" ADD COLUMN "featured_post_id" integer;
  ALTER TABLE "navigation_items_columns_links" ADD CONSTRAINT "navigation_items_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_items_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_items_columns" ADD CONSTRAINT "navigation_items_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_items"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "navigation_items_columns_links_order_idx" ON "navigation_items_columns_links" USING btree ("_order");
  CREATE INDEX "navigation_items_columns_links_parent_id_idx" ON "navigation_items_columns_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_items_columns_order_idx" ON "navigation_items_columns" USING btree ("_order");
  CREATE INDEX "navigation_items_columns_parent_id_idx" ON "navigation_items_columns" USING btree ("_parent_id");
  ALTER TABLE "navigation_items" ADD CONSTRAINT "navigation_items_featured_post_id_posts_id_fk" FOREIGN KEY ("featured_post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "navigation_items_featured_post_idx" ON "navigation_items" USING btree ("featured_post_id");
  ALTER TABLE "navigation_items_columns_links" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_items_columns" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "navigation_items_columns_links" CASCADE;
  DROP TABLE "navigation_items_columns" CASCADE;
  ALTER TABLE "navigation_items" DROP CONSTRAINT "navigation_items_featured_post_id_posts_id_fk";
  
  DROP INDEX "navigation_items_featured_post_idx";
  ALTER TABLE "navigation_items" DROP COLUMN "feature";
  ALTER TABLE "navigation_items" DROP COLUMN "featured_post_id";
  DROP TYPE "public"."enum_navigation_items_feature";`)
}
