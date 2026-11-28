"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { deleteMark, upsertMark } from "@/lib/data";
import { isDate, nowTime } from "@/lib/dates";
import { SESSION_COOKIE, verifySessionValue } from "@/lib/session";
import type { Reason, Status } from "@/lib/types";

const STATUSES: Status[] = ["present", "half", "absent"];
const REASONS: Reason[] = ["personal", "weather", "asked", "other"];

async function requireOwner() {
  const ok = await verifySessionValue((await cookies()).get(SESSION_COOKIE)?.value);
  if (!ok) throw new Error("Нужно войти заново");
}

function cleanTime(t: unknown): string | null {
  return typeof t === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? t : null;
}

function refresh() {
  revalidatePath("/", "layout");
}

export type MarkInput = {
  employeeId: number;
  day: string;
  status: Status;
  arrived?: string | null;
  reason?: Reason | null;
  comment?: string | null;
};

export async function saveMark(input: MarkInput) {
  await requireOwner();
  if (!Number.isInteger(input.employeeId) || !isDate(input.day) || !STATUSES.includes(input.status)) {
    throw new Error("Неверные данные отметки");
  }
  const absent = input.status === "absent";
  const reason = absent && input.reason && REASONS.includes(input.reason) ? input.reason : null;
  const comment = absent ? (input.comment ?? "").trim().slice(0, 300) || null : null;
  await upsertMark({
    employeeId: input.employeeId,
    day: input.day,
    status: input.status,
    arrived: absent ? null : cleanTime(input.arrived) ?? nowTime(),
    reason,
    comment,
  });
  refresh();
}

/** «Все остальные пришли»: отмечает пришедшими тех, у кого ещё нет отметки за день */
export async function markRestPresent(day: string, employeeIds: number[], time?: string) {
  await requireOwner();
  if (!isDate(day)) throw new Error("Неверная дата");
  const t = cleanTime(time) ?? nowTime();
  for (const id of employeeIds.filter(Number.isInteger)) {
    await upsertMark({ employeeId: id, day, status: "present", arrived: t, reason: null, comment: null });
  }
  refresh();
}

export async function removeMark(employeeId: number, day: string) {
  await requireOwner();
  if (!Number.isInteger(employeeId) || !isDate(day)) throw new Error("Неверные данные");
  await deleteMark(employeeId, day);
  refresh();
}
