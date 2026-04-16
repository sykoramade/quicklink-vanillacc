import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { links, clicks } from "@/lib/schema";
import { eq, isNull } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  try {
    const [link] = await db
      .select()
      .from(links)
      .where(eq(links.slug, slug))
      .limit(1);

    if (!link) {
      return NextResponse.redirect(new URL("/not-found", request.url));
    }

    if (link.deletedAt !== null) {
      return NextResponse.redirect(new URL("/not-found", request.url));
    }

    // Record the click (fire and forget - don't await to keep response fast)
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      null;
    const userAgent = request.headers.get("user-agent") ?? null;

    // Insert click asynchronously
    db.insert(clicks)
      .values({
        linkId: link.id,
        ipAddress,
        userAgent,
      })
      .catch((err) => console.error("Failed to record click:", err));

    return NextResponse.redirect(link.originalUrl, {
      status: 302,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Redirect error:", error);
    return NextResponse.redirect(new URL("/not-found", request.url));
  }
}
