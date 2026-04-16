import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { links, clicks } from "@/lib/schema";
import { eq, isNull, sql, and } from "drizzle-orm";
import { CreateLinkForm } from "@/components/create-link-form";
import { LinkList } from "@/components/link-list";
import { NavBar } from "@/components/nav-bar";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Fetch links with click counts
  const userLinks = await db
    .select({
      id: links.id,
      slug: links.slug,
      originalUrl: links.originalUrl,
      createdAt: links.createdAt,
      clickCount: sql<number>`count(${clicks.id})::int`,
    })
    .from(links)
    .leftJoin(clicks, eq(clicks.linkId, links.id))
    .where(and(eq(links.userId, session.user.id), isNull(links.deletedAt)))
    .groupBy(links.id)
    .orderBy(links.createdAt);

  const sortedLinks = [...userLinks].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar user={session.user} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Your Links</h2>
          <p className="text-slate-500">
            {sortedLinks.length === 0
              ? "You haven't created any links yet."
              : `${sortedLinks.length} link${sortedLinks.length === 1 ? "" : "s"} created`}
          </p>
        </div>

        <CreateLinkForm />

        <div className="mt-8">
          <LinkList initialLinks={sortedLinks} />
        </div>
      </main>
    </div>
  );
}
