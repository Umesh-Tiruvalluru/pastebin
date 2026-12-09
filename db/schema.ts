import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  integer,
  primaryKey,
  uniqueIndex,
  index,
  check,
  customType,
} from "drizzle-orm/pg-core";

const bytea = customType<{
  data: Buffer;
  driverData: Buffer;
}>({
  dataType() {
    return "bytea";
  },
});

export const pastes = pgTable(
  "pastes",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    slug: varchar("slug", { length: 32 }).notNull(),

    content: text("content").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    })
      .notNull()
      .defaultNow(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
      mode: "date",
    }),

    maxViews: integer("max_views"),
  },
  (table) => [
    uniqueIndex("pastes_slug_unique").on(table.slug),

    index("pastes_expires_at_idx")
      .on(table.expiresAt)
      .where(sql`${table.expiresAt} IS NOT NULL`),

    check(
      "pastes_content_not_empty",
      sql`length(btrim(${table.content})) > 0`,
    ),

    check(
      "pastes_content_size_limit",
      sql`octet_length(${table.content}) <= 102400`,
    ),

    check(
      "pastes_max_views_positive",
      sql`${table.maxViews} IS NULL OR ${table.maxViews} > 0`,
    ),

    check(
      "pastes_expiry_after_creation",
      sql`${table.expiresAt} IS NULL OR ${table.expiresAt} > ${table.createdAt}`,
    ),
  ],
);

export const pasteViews = pgTable(
  "paste_views",
  {
    pasteId: uuid("paste_id")
      .notNull()
      .references(() => pastes.id, { onDelete: "cascade" }),

    visitorHash: bytea("visitor_hash").notNull(),

    firstViewedAt: timestamp("first_viewed_at", {
      withTimezone: true,
      mode: "date",
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      name: "paste_views_pkey",
      columns: [table.pasteId, table.visitorHash],
    }),

    check(
      "paste_views_visitor_hash_length",
      sql`octet_length(${table.visitorHash}) = 32`,
    ),
  ],
);
