export const EXPIRY_OPTIONS = [
  { value: "10m", label: "10 minutes" },
  { value: "1h", label: "1 hour" },
  { value: "1d", label: "1 day" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "never", label: "Never" },
] as const;

export type ExpiryValue = (typeof EXPIRY_OPTIONS)[number]["value"];

const EXPIRY_MS: Record<ExpiryValue, number | null> = {
  "10m": 10 * 60_000,
  "1h": 3_600_000,
  "1d": 86_400_000,
  "7d": 604_800_000,
  "30d": 2_592_000_000,
  never: null,
};

export function expiresAtFor(value: ExpiryValue, from: Date = new Date()): Date | null {
  const ms = EXPIRY_MS[value];
  return ms === null ? null : new Date(from.getTime() + ms);
}