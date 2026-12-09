export function isUniqueViolation(err: unknown): boolean {
  if (typeof err === "object" && err !== null && (err as { code?: string }).code === "23505") {
    return true;
  }
  const message = err instanceof Error ? err.message : String(err);
  return message.includes("duplicate key") && message.includes("pastes_slug_unique");
}