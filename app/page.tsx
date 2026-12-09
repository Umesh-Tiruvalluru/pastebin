import { PasteForm } from "@/components/paste-form";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Paste</h1>
      <p className="mt-2 text-neutral-600">
        Share text that expires automatically or self-destructs after a set number of views.
      </p>
      <PasteForm />
    </main>
  );
}