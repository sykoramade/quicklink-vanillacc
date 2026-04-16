import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { links, clicks } from "@/lib/schema";
import { eq, and, isNull, gte, sql } from "drizzle-orm";
import { NavBar } from "@/components/nav-bar";
import { AnalyticsChart } from "@/components/analytics-chart";
import Link from "next/link";
import { formatDate, truncateUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { id: string };
}

export default async function AnalyticsPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [link] = await db
    .select()
    .from(links)
    .where(
      and(
        eq(links.id, params.id),
        eq(links.userId, session.user.id),
        isNull(links.deletedAt)
      )
    )
    .limit(1);

  if (!link) {
    notFound();
  }

  // Total clicks
  const [totalResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(clicks)
    .where(eq(clicks.linkId, link.id));

  const totalClicks = totalResult?.count ?? 0;

  // Last 7 days daily clicks
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const dailyClicksRaw = await db
    .select({
      date: sql<string>`DATE(clicked_at AT TIME ZONE 'UTC')::text`,
      count: sql<number>`count(*)::int`,
    })
    .from(clicks)
    .where(and(eq(clicks.linkId, link.id), gte(clicks.clickedAt, sevenDaysAgo)))
    .groupBy(sql`DATE(clicked_at AT TIME ZONE 'UTC')`)
    .orderBy(sql`DATE(clicked_at AT TIME ZONE 'UTC')`);

  // Fill in missing days
  const dataMap = new Map(dailyClicksRaw.map((d) => [d.date, d.count]));
  const dailyClicks: { date: string; count: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    dailyClicks.push({ date: dateStr, count: dataMap.get(dateStr) ?? 0 });
  }

  const baseUrl = process.env.NEXTAUTH_URL ?? "";

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar user={session.user} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Link Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Short Link</p>
              <a
                href={`${baseUrl}/${link.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 font-medium hover:underline break-all"
              >
                {baseUrl}/{link.slug}
              </a>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Destination</p>
              <a
                href={link.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-700 hover:underline break-all text-sm"
              >
                {truncateUrl(link.originalUrl, 70)}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-blue-700">{totalClicks.toLocaleString()}</div>
              <div className="text-sm text-blue-600 mt-1">Total Clicks</div>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 text-center">
              <div className="text-lg font-semibold text-slate-700">{formatDate(link.createdAt)}</div>
              <div className="text-sm text-slate-500 mt-1">Created</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Clicks — Last 7 Days</h3>
          <AnalyticsChart data={dailyClicks} />
        </div>
      </main>
    </div>
  );
}
