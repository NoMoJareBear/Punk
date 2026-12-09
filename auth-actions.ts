"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword, setSession, clearSession } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function register(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim().slice(0, 40);
  const password = String(formData.get("password") ?? "");

  if (username.length < 3 || password.length < 6) {
    redirect("/register?error=invalid");
  }

  const existing = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.username, username),
  });
  if (existing) {
    redirect("/register?error=taken");
  }

  const passwordHash = await hashPassword(password);
  const [user] = await db
    .insert(users)
    .values({ username, passwordHash })
    .returning();

  await setSession(user.id);
  redirect("/");
}

export async function login(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const user = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.username, username),
  });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    redirect("/login?error=invalid");
  }

  await setSession(user.id);
  redirect("/");
}

export async function logout() {
  await clearSession();
  redirect("/");
}
