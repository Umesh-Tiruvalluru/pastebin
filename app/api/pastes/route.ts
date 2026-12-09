import type { NextRequest } from "next/server";
import { createPaste } from "@/lib/pastes";
import { createPasteSchema } from "@/lib/validate";

function baseUrl(req: NextRequest): string {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  const proto = req.headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createPasteSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  try {
    const paste = await createPaste(parsed.data);
    return Response.json(
      {
        slug: paste.slug,
        url: `${baseUrl(req)}/p/${paste.slug}`,
        expiresAt: paste.expiresAt?.toISOString() ?? null,
        maxViews: parsed.data.maxViews,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/pastes]", err);
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}