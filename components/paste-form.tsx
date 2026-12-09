"use client";

import { useMemo, useRef, useState } from "react";
import { EXPIRY_OPTIONS } from "@/lib/expiry";

const MAX_BYTES = 100 * 1024;

type CreatedPaste = {
  slug: string;
  url: string;
  expiresAt: string | null;
  maxViews: number | null;
  error?: string;
};

export function PasteForm() {
  const [content, setContent] = useState("");
  const [expiry, setExpiry] = useState("1d");
  const [maxViews, setMaxViews] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedPaste | null>(null);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const bytes = useMemo(() => new TextEncoder().encode(content).length, [content]);
  const tooBig = bytes > MAX_BYTES;
  const blank = content.trim().length === 0;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting || blank || tooBig) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          expiry,
          maxViews: maxViews === "" ? null : Number(maxViews),
        }),
      });
      const data = (await res.json()) as CreatedPaste;
      if (!res.ok) throw new Error(data.error ?? "Failed to create paste");
      setCreated(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create paste");
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setCreated(null);
    setContent("");
    setMaxViews("");
    setExpiry("1d");
    setCopied(false);
    textareaRef.current?.focus();
  }

  if (created) {
    return (
      <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <h2 className="text-lg font-semibold text-emerald-900">Paste created</h2>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={created.url}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 font-mono text-sm"
          />
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(created.url);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
          <a
            href={created.url}
            className="rounded-lg border border-emerald-300 px-4 py-2 text-center text-sm hover:bg-emerald-100"
          >
            Open
          </a>
        </div>
        <p className="mt-3 text-sm text-emerald-800">
          Expires:{" "}
          {created.expiresAt
            ? new Date(created.expiresAt).toLocaleString()
            : "never"}
          {created.maxViews ? ` · Self-destructs after ${created.maxViews} views` : ""}
        </p>
        <button type="button" onClick={reset} className="mt-3 text-sm text-emerald-800 underline">
          Create another paste
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }
        }}
        rows={14}
        autoFocus
        placeholder="Paste your text here…  (Ctrl/⌘ + Enter to submit)"
        className="w-full rounded-xl border border-neutral-300 p-4 font-mono text-sm focus:border-neutral-900 focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <span className="text-neutral-600">Expires in</span>
          <select
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            className="rounded-lg border border-neutral-300 bg-white px-2 py-1.5"
          >
            {EXPIRY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-neutral-600">Burn after</span>
          <input
            type="number"
            min={1}
            value={maxViews}
            onChange={(e) => setMaxViews(e.target.value)}
            placeholder="views (optional)"
            className="w-36 rounded-lg border border-neutral-300 px-2 py-1.5"
          />
        </label>

        <span className={tooBig ? "font-medium text-red-600" : "text-neutral-500"}>
          {bytes.toLocaleString()} / 102,400 bytes
        </span>

        <button
          type="submit"
          disabled={submitting || blank || tooBig}
          className="ml-auto rounded-lg bg-neutral-900 px-5 py-2 font-medium text-white disabled:opacity-40"
        >
          {submitting ? "Creating…" : "Create paste"}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}