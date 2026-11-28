"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_DAYS, checkCredentials, createSessionValue } from "@/lib/session";

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const user = String(form.get("user") ?? "");
  const password = String(form.get("password") ?? "");
  if (!checkCredentials(user, password)) {
    await new Promise((r) => setTimeout(r, 700)); // замедляем подбор пароля
    return "Неверный логин или пароль";
  }
  (await cookies()).set(SESSION_COOKIE, await createSessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
