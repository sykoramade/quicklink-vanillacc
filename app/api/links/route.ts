import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { links } from "@/lib/schema";
import { eq, isNull, desc, and } from "drizzle-orm";
import { generateSlug, isValidUrl, isValidSlug } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const createLinkSchema = z.object({
  originalUrl: z
    .string()
    .min(1, "URL is required")
    .max(2048, "URL too long")
    .refine(isValidUrl, "Please enter a valid URL (must start with http:// or https://)"),
  customSlug: z
    .string()
    .max(64, "Custom slug too long")
    .refine(
      (s) => s === "" || isValidSlug(s),
      "Slug can only contain letters, numbers, and hyphens"
    )
    .optional(),
});

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userLinks = await db
      .select()
      .from(links)
      .where(and(eq(links.userId, session.user.id), isNull(links.deletedAt)))
      .orderBy(desc(links.createdAt));

    return NextResponse.json({ links: userLinks });
  } catch (error) {
    console.error("Failed to fetch links:", error);
    return NextResponse.json({ error: "Failed to fetch links" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createLinkSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { originalUrl, customSlug } = parsed.data;

    // Rate limit check
    const { allowed, remaining } = await checkRateLimit(session.user.id);
    if (!allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. You can create up to 60 links per hour." },
        { status: 429 }
      );
    }

    // Determine slug
    let slug = customSlug && customSlug.trim() !== "" ? customSlug.trim() : generateSlug();

    // Check slug uniqueness
    const [existing] = await db
      .select({ id: links.id })
      .from(links)
      .where(eq(links.slug, slug))
      .limit(1);

    if (existing) {
      if (customSlug && customSlug.trim() !== "") {
        return NextResponse.json(
          { error: `The slug "${slug}" is already taken. Please choose a different one.` },
          { status: 409 }
        );
      }
      // Auto-generated collision (unlikely but handle it)
      slug = generateSlug();
    }

    const [link] = await db
      .insert(links)
      .values({
        userId: session.user.id,
        slug,
        originalUrl,
      })
      .returning();

    return NextResponse.json({ link, remaining }, { status: 201 });
  } catch (error) {
    console.error("Failed to create link:", error);
    return NextResponse.json({ error: "Failed to create link" }, { status: 500 });
  }
}
