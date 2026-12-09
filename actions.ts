"use server";

import { db } from "@/db";
import { forums, posts, threads } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";

function clean(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

export async function createThread(formData: FormData) {
  await ensureSeeded();
  const forumSlug = clean(formData.get("forumSlug"), 120);
  const title = clean(formData.get("title"), 200);
  const content = clean(formData.get("content"), 5000);

  const currentUser = await getCurrentUser();
  const authorName = currentUser?.username || clean(formData.get("authorName"), 80) || "Anonymous Punk";

  if (!forumSlug || title.length < 3 || content.length < 3) {
    redirect(`/forums/${forumSlug || ""}?error=invalid`);
  }

  // Persist guest name if not logged in
  if (!currentUser) {
    const cookieStore = await cookies();
    cookieStore.set("punkvault_name", authorName, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  const forum = await db.query.forums.findFirst({
    where: (f, { eq }) => eq(f.slug, forumSlug),
  });
  if (!forum) {
    redirect("/");
  }

  const now = new Date();
  const [thread] = await db
    .insert(threads)
    .values({
      forumId: forum.id,
      title,
      authorName,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  await db.insert(posts).values({
    threadId: thread.id,
    authorName,
    content,
    isOriginalPost: true,
    createdAt: now,
  });

  revalidatePath("/");
  revalidatePath(`/forums/${forumSlug}`);
  redirect(`/threads/${thread.id}`);
}

export async function createReply(formData: FormData) {
  await ensureSeeded();
  const threadId = Number(formData.get("threadId"));
  const content = clean(formData.get("content"), 5000);

  const currentUser = await getCurrentUser();
  const authorName = currentUser?.username || clean(formData.get("authorName"), 80) || "Anonymous Punk";

  if (!Number.isFinite(threadId) || content.length < 2) {
    redirect("/");
  }

  if (!currentUser) {
    const cookieStore = await cookies();
    cookieStore.set("punkvault_name", authorName, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  const thread = await db.query.threads.findFirst({
    where: (t, { eq }) => eq(t.id, threadId),
    with: { forum: true },
  });
  if (!thread || thread.isLocked) {
    redirect(thread ? `/threads/${thread.id}` : "/");
  }

  const now = new Date();
  await db.insert(posts).values({
    threadId: thread.id,
    authorName,
    content,
    isOriginalPost: false,
    createdAt: now,
  });
  await db.update(threads).set({ updatedAt: now }).where(eq(threads.id, thread.id));

  revalidatePath("/");
  revalidatePath(`/forums/${thread.forum.slug}`);
  revalidatePath(`/threads/${thread.id}`);
  redirect(`/threads/${thread.id}#reply`);
}