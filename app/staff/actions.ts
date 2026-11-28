"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { monthOf, today } from "@/lib/dates";
import { SESSION_COOKIE, verifySessionValue } from "@/lib/session";

async function requireOwner() {
  if (!(await verifySessionValue((await cookies()).get(SESSION_COOKIE)?.value))) throw new Error("Нужно войти заново");
}

function parseName(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim().replace(/\s+/g, " ");
  return s.length >= 1 && s.length <= 40 ? s : null;
}

function parseSalary(v: FormDataEntryValue | null): number | null {
  const n = Number(String(v ?? "").replace(/[\s ₸,]/g, ""));
  return Number.isInteger(n) && n >= 0 && n <= 100_000_000 ? n : null;
}

const thisMonthStart = () => `${monthOf(today())}-01`;

export async function addEmployee(_prev: string | null, form: FormData): Promise<string | null> {
  await requireOwner();
  const name = parseName(form.get("name"));
  const salary = parseSalary(form.get("salary"));
  if (!name) return "Введите имя";
  if (salary === null) return "Введите оклад числом, например 300000";
  await sql.begin(async (tx) => {
    const [{ n }] = await tx<{ n: number }[]>`SELECT coalesce(max(sort), -1) + 1 AS n FROM employees`;
    const [{ id }] = await tx<{ id: number }[]>`INSERT INTO employees (name, color, sort) VALUES (${name}, ${n % 6}, ${n}) RETURNING id`;
    // новый сотрудник: оклад действует с начала текущего месяца
    await tx`INSERT INTO salaries (employee_id, from_month, amount) VALUES (${id}, ${thisMonthStart()}, ${salary})`;
  });
  revalidatePath("/", "layout");
  return null;
}

export async function updateEmployee(_prev: string | null, form: FormData): Promise<string | null> {
  await requireOwner();
  const id = Number(form.get("id"));
  const name = parseName(form.get("name"));
  const salary = parseSalary(form.get("salary"));
  if (!Number.isInteger(id)) return "Сотрудник не найден";
  if (!name) return "Введите имя";
  if (salary === null) return "Введите оклад числом, например 300000";
  await sql.begin(async (tx) => {
    await tx`UPDATE employees SET name = ${name} WHERE id = ${id}`;
    // новый оклад действует с начала текущего месяца; прошлые месяцы не пересчитываются
    await tx`
      INSERT INTO salaries (employee_id, from_month, amount) VALUES (${id}, ${thisMonthStart()}, ${salary})
      ON CONFLICT (employee_id, from_month) DO UPDATE SET amount = EXCLUDED.amount`;
  });
  revalidatePath("/", "layout");
  return null;
}

export async function setActive(id: number, active: boolean) {
  await requireOwner();
  if (!Number.isInteger(id)) throw new Error("Сотрудник не найден");
  await sql`UPDATE employees SET active = ${active} WHERE id = ${id}`;
  revalidatePath("/", "layout");
}
