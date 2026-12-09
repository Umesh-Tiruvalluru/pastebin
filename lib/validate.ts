import { z } from "zod";
import type { ExpiryValue } from "./expiry";

export const MAX_CONTENT_BYTES = 100 * 1024;

const EXPIRY_VALUES = ["10m", "1h", "1d", "7d", "30d", "never"] as const satisfies readonly ExpiryValue[];

export const createPasteSchema = z.object({
  content: z
    .string()
    .min(1, "Content is required")
    .refine((v) => v.trim().length > 0, "Content cannot be blank")
    .refine(
      (v) => new TextEncoder().encode(v).length <= MAX_CONTENT_BYTES,
      `Content exceeds the ${MAX_CONTENT_BYTES / 1024} KB limit`,
    ),
  expiry: z.enum(EXPIRY_VALUES).default("1d"),
  maxViews: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
    z.number().int().min(1, "Max views must be at least 1").max(1_000_000, "Max views is too large").nullable(),
  ),
});

export type CreatePasteInput = z.infer<typeof createPasteSchema>;