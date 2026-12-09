import { createHash } from "node:crypto";

type HeaderLike = { get(name: string): string | null };

export function visitorHashFromHeaders(headers: HeaderLike): Buffer {
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown";
  const ua = headers.get("user-agent") ?? "";
  const salt = process.env.VISITOR_HASH_SALT;

  if (!salt) {
    // Don't crash in dev, but this must be set in production.
    console.warn("[visitor] VISITOR_HASH_SALT is not set — using an insecure default.");
  }

  return createHash("sha256").update(`${salt ?? "dev-insecure-salt"}|${ip}|${ua}`).digest();
}