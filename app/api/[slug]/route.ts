import type { NextRequest } from "next/server";
import { getPasteForView } from "@/lib/pastes";
import { visitorHashFromHeaders } from "@/lib/visitor";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
    const result = await getPasteForView(slug, visitorHashFromHeaders(req.headers));

    switch (result.status) {
      case "not_found":
        return Response.json({ error: "Paste not found" }, { status: 404 });
      case "expired":
        return Response.json({ error: "This paste has expired" }, { status: 410 });
      case "burned":
        return Response.json({ error: "This paste reached its maximum view count" }, { status: 410 });
      case "ok":
        return Response.json({
          slug,
          content: result.content,
          createdAt: result.createdAt.toISOString(),
          expiresAt: result.expiresAt?.toISOString() ?? null,
          maxViews: result.maxViews,
          views: result.views,
        });
    }
  } catch (err) {
    console.error("[GET /api/pastes/:slug]", err);
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}