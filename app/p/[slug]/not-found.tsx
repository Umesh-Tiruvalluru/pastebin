import Link from "next/link";

export default function PasteNotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Paste not found</h1>
      <p className="mt-2 text-neutral-600">
        It may have expired, self-destructed, or the link is wrong.
      </p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white">
        Create a new paste
      </Link>
    </main>
  );
}