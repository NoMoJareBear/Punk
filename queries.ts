import { db } from "@/db";
import { categories, forums, posts, threads } from "@/db/schema";
import { and, count, desc, eq, ilike, inArray, sql } from "drizzle-orm";
import { ensureSeeded } from "./seed";

export async function getForumIndexData() {
  await ensureSeeded();

  const cats = await db.query.categories.findMany({
    orderBy: (c, { asc }) => [asc(c.sortOrder)],
    with: {
      forums: {
        orderBy: (f, { asc }) => [asc(f.sortOrder)],
      },
    },
  });

  const forumIds = cats.flatMap((c) => c.forums.map((f) => f.id));
  if (forumIds.length === 0) {
    return { categories: [], stats: await getSiteStats() };
  }

  const threadCounts = await db
    .select({ forumId: threads.forumId, value: count() })
    .from(threads)
    .where(inArray(threads.forumId, forumIds))
    .groupBy(threads.forumId);

  const postCounts = await db
    .select({ forumId: threads.forumId, value: count(posts.id) })
    .from(posts)
    .innerJoin(threads, eq(posts.threadId, threads.id))
    .where(inArray(threads.forumId, forumIds))
    .groupBy(threads.forumId);

  const latestThreads = await db
    .select({
      forumId: threads.forumId,
      threadId: threads.id,
      threadTitle: threads.title,
      updatedAt: threads.updatedAt,
    })
    .from(threads)
    .where(inArray(threads.forumId, forumIds))
    .orderBy(desc(threads.updatedAt));

  const latestPostRows = await db
    .select({
      threadId: posts.threadId,
      authorName: posts.authorName,
      createdAt: posts.createdAt,
    })
    .from(posts)
    .orderBy(desc(posts.createdAt));

  const threadCountMap = new Map(threadCounts.map((r) => [r.forumId, Number(r.value)]));
  const postCountMap = new Map(postCounts.map((r) => [r.forumId, Number(r.value)]));

  const latestThreadByForum = new Map<number, { threadId: number; title: string; updatedAt: Date }>();
  for (const t of latestThreads) {
    if (!latestThreadByForum.has(t.forumId)) {
      latestThreadByForum.set(t.forumId, {
        threadId: t.threadId,
        title: t.threadTitle,
        updatedAt: t.updatedAt,
      });
    }
  }

  const latestPostByThread = new Map<number, { authorName: string; createdAt: Date }>();
  for (const p of latestPostRows) {
    if (!latestPostByThread.has(p.threadId)) {
      latestPostByThread.set(p.threadId, { authorName: p.authorName, createdAt: p.createdAt });
    }
  }

  const enriched = cats.map((cat) => ({
    ...cat,
    forums: cat.forums.map((f) => {
      const latestThread = latestThreadByForum.get(f.id);
      const latestPost = latestThread ? latestPostByThread.get(latestThread.threadId) : undefined;
      return {
        ...f,
        threadCount: threadCountMap.get(f.id) ?? 0,
        postCount: postCountMap.get(f.id) ?? 0,
        latestThread: latestThread
          ? {
              id: latestThread.threadId,
              title: latestThread.title,
              authorName: latestPost?.authorName ?? "—",
              at: latestPost?.createdAt ?? latestThread.updatedAt,
            }
          : null,
      };
    }),
  }));

  return { categories: enriched, stats: await getSiteStats() };
}

export async function getSiteStats() {
  await ensureSeeded();
  const [threadRow] = await db.select({ value: count() }).from(threads);
  const [postRow] = await db.select({ value: count() }).from(posts);
  const memberRows = await db
    .selectDistinct({ authorName: posts.authorName })
    .from(posts);
  const [latestPost] = await db
    .select({ authorName: posts.authorName })
    .from(posts)
    .orderBy(desc(posts.createdAt))
    .limit(1);

  return {
    threadCount: Number(threadRow?.value ?? 0),
    postCount: Number(postRow?.value ?? 0),
    memberCount: memberRows.length,
    newestMember: latestPost?.authorName ?? "—",
  };
}

export async function getForumBySlug(slug: string) {
  await ensureSeeded();
  const forum = await db.query.forums.findFirst({
    where: (f, { eq }) => eq(f.slug, slug),
    with: { category: true },
  });
  if (!forum) return null;

  const threadRows = await db
    .select({
      id: threads.id,
      title: threads.title,
      authorName: threads.authorName,
      isPinned: threads.isPinned,
      isLocked: threads.isLocked,
      viewCount: threads.viewCount,
      createdAt: threads.createdAt,
      updatedAt: threads.updatedAt,
      replyCount: sql<number>`count(${posts.id}) - 1`,
      lastPostAt: sql<Date>`max(${posts.createdAt})`,
    })
    .from(threads)
    .leftJoin(posts, eq(posts.threadId, threads.id))
    .where(eq(threads.forumId, forum.id))
    .groupBy(threads.id)
    .orderBy(desc(threads.isPinned), desc(threads.updatedAt));

  const latestAuthors = await db
    .select({ threadId: posts.threadId, authorName: posts.authorName, createdAt: posts.createdAt })
    .from(posts)
    .innerJoin(threads, eq(posts.threadId, threads.id))
    .where(eq(threads.forumId, forum.id))
    .orderBy(desc(posts.createdAt));

  const lastAuthorByThread = new Map<number, string>();
  for (const row of latestAuthors) {
    if (!lastAuthorByThread.has(row.threadId)) {
      lastAuthorByThread.set(row.threadId, row.authorName);
    }
  }

  return {
    ...forum,
    threads: threadRows.map((t) => ({
      ...t,
      replyCount: Math.max(0, Number(t.replyCount ?? 0)),
      lastPostAt: t.lastPostAt ?? t.updatedAt,
      lastPostAuthor: lastAuthorByThread.get(t.id) ?? t.authorName,
    })),
  };
}

export async function getThreadById(id: number) {
  await ensureSeeded();

  await db
    .update(threads)
    .set({ viewCount: sql`${threads.viewCount} + 1` })
    .where(eq(threads.id, id));

  const thread = await db.query.threads.findFirst({
    where: (t, { eq }) => eq(t.id, id),
    with: {
      forum: { with: { category: true } },
      posts: { orderBy: (p, { asc }) => [asc(p.createdAt)] },
    },
  });

  return thread ?? null;
}

export async function searchThreads(query: string) {
  await ensureSeeded();
  const q = query.trim();
  if (!q) return [];
  const pattern = `%${q}%`;
  const rows = await db
    .select({
      id: threads.id,
      title: threads.title,
      authorName: threads.authorName,
      updatedAt: threads.updatedAt,
      forumName: forums.name,
      forumSlug: forums.slug,
      replyCount: sql<number>`count(${posts.id}) - 1`,
    })
    .from(threads)
    .innerJoin(forums, eq(threads.forumId, forums.id))
    .leftJoin(posts, eq(posts.threadId, threads.id))
    .where(ilike(threads.title, pattern))
    .groupBy(threads.id, forums.id)
    .orderBy(desc(threads.updatedAt))
    .limit(30);
  return rows.map((r) => ({ ...r, replyCount: Math.max(0, Number(r.replyCount ?? 0)) }));
}