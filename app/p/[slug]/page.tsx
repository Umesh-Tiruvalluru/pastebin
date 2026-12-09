import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getPasteForView } from "@/lib/pastes";
import { visitorHashFromHeaders } from "@/lib/visitor";
import { CopyButton } from "@/components/copy-button";

export const instant = false;

const fmt = (d: Date) =>
  `${new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(d)} UTC`;

export default async function PastePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const h = await headers();
  const result = await getPasteForView(slug, visitorHashFromHeaders(h));

  if (result.status === "not_found") notFound();

  if (result.status === "expired" || result.status === "burned") {
    const title = result.status === "expired" ? "This paste has expired" : "This paste has self-destructed";
    const body =
      result.status === "expired"
        ? "The expiry window set by the author has passed."
        : "It reached its maximum number of unique views.";
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-neutral-600">{body}</p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white">
          Create a new paste
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-600">
        <span>Created {fmt(result.createdAt)}</span>
        <span>·</span>
        <span>{result.expiresAt ? `Expires ${fmt(result.expiresAt)}` : "Never expires"}</span>
        <span>·</span>
        <span>
          {result.maxViews !== null
            ? `${result.views} / ${result.maxViews} unique views`
            : `${result.views} unique views`}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <CopyButton text={result.content} label="Copy content" />
          <a
            href={`/api/pastes/${slug}/raw`}
            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
          >
            Raw
          </a>
        </div>
      </div>

      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-neutral-300 p-4 font-mono text-sm">
        {result.content}
      </pre>

      <div className="mt-6">
        <Link href="/" className="text-sm text-neutral-600 underline">
          Create a new paste
        </Link>
      </div>
    </main>
  );
}