import { db } from "./db";
import { links } from "./schema";
import { eq, gte, and, isNull } from "drizzle-orm";

const RATE_LIMIT_PER_HOUR = 60;

export async function checkRateLimit(userId: string): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const resetAt = new Date(Date.now() + 60 * 60 * 1000);

  const recentLinks = await db
    .select({ id: links.id })
    .from(links)
    .where(
      and(
        eq(links.userId, userId),
        gte(links.createdAt, oneHourAgo),
        isNull(links.deletedAt)
      )
    );

  const count = recentLinks.length;
  const remaining = Math.max(0, RATE_LIMIT_PER_HOUR - count);
  const allowed = count < RATE_LIMIT_PER_HOUR;

  return { allowed, remaining, resetAt };
}
