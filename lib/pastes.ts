import { count, eq, lt } from "drizzle-orm";
import { db } from "@/db";
import { pasteViews, pastes } from "@/db/schema";
import { generateSlug } from "./slug";
import { expiresAtFor, type ExpiryValue } from "./expiry";
import { isUniqueViolation } from "./db-errors";

export interface CreatedPaste {
  slug: string;
  expiresAt: Date | null;
}

export async function createPaste(input: {
  content: string;
  expiry: ExpiryValue;
  maxViews: number | null;
}): Promise<CreatedPaste> {
  const expiresAt = expiresAtFor(input.expiry);

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .insert(pastes)
        .values({
          slug: generateSlug(),
          content: input.content,
          expiresAt,
          maxViews: input.maxViews,
        })
        .returning({ slug: pastes.slug, expiresAt: pastes.expiresAt });
      return row;
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
    }
  }
  throw new Error("Could not allocate a unique slug");
}

export type PasteViewResult =
  | {
      status: "ok";
      content: string;
      createdAt: Date;
      expiresAt: Date | null;
      maxViews: number | null;
      views: number; 
    }
  | { status: "not_found" }
  | { status: "expired" }
  | { status: "burned" }; 

export async function getPasteForView(slug: string, visitorHash: Buffer): Promise<PasteViewResult> {
  const [paste] = await db.select().from(pastes).where(eq(pastes.slug, slug)).limit(1);

  if (!paste) return { status: "not_found" };
  if (paste.expiresAt !== null && paste.expiresAt.getTime() <= Date.now()) {
    return { status: "expired" };
  }

  const [{ value: views }] = await db
    .select({ value: count() })
    .from(pasteViews)
    .where(eq(pasteViews.pasteId, paste.id));

  if (paste.maxViews !== null && views >= paste.maxViews) {
    return { status: "burned" };
  }

  const inserted = await db
    .insert(pasteViews)
    .values({ pasteId: paste.id, visitorHash })
    .onConflictDoNothing()
    .returning({ pasteId: pasteViews.pasteId });

  return {
    status: "ok",
    content: paste.content,
    createdAt: paste.createdAt,
    expiresAt: paste.expiresAt,
    maxViews: paste.maxViews,
    views: views + (inserted.length > 0 ? 1 : 0),
  };
}

export async function deleteExpiredPastes(): Promise<number> {
  const deleted = await db
    .delete(pastes)
    .where(lt(pastes.expiresAt, new Date()))
    .returning({ id: pastes.id });
  return deleted.length;
}