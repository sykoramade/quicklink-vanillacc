import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { links, clicks } from "@/lib/schema";
import { eq, and, isNull, gte, sql } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    // Verify ownership
    const [link] = await db
      .select()
      .from(links)
      .where(
        and(
          eq(links.id, id),
          eq(links.userId, session.user.id),
          isNull(links.deletedAt)
        )
      )
      .limit(1);

    if (!link) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    // Total clicks
    const [totalResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(clicks)
      .where(eq(clicks.linkId, id));

    const totalClicks = totalResult?.count ?? 0;

    // Clicks over last 7 days (daily totals)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyClicks = await db
      .select({
        date: sql<string>`DATE(clicked_at AT TIME ZONE 'UTC')::text`,
        count: sql<number>`count(*)::int`,
      })
      .from(clicks)
      .where(
        and(eq(clicks.linkId, id), gte(clicks.clickedAt, sevenDaysAgo))
      )
      .groupBy(sql`DATE(clicked_at AT TIME ZONE 'UTC')`)
      .orderBy(sql`DATE(clicked_at AT TIME ZONE 'UTC')`);

    // Fill in missing days with 0
    const filledDailyClicks = fillMissingDays(dailyClicks, sevenDaysAgo);

    return NextResponse.json({
      link,
      totalClicks,
      dailyClicks: filledDailyClicks,
    });
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}

function fillMissingDays(
  data: { date: string; count: number }[],
  startDate: Date
): { date: string; count: number }[] {
  const result: { date: string; count: number }[] = [];
  const dataMap = new Map(data.map((d) => [d.date, d.count]));

  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    result.push({ date: dateStr, count: dataMap.get(dateStr) ?? 0 });
  }

  return result;
}
