import "server-only";
import { sql } from "./db";
import { daysInMonth } from "./dates";
import type { Employee, Mark, Reason, Status } from "./types";

type MarkRow = { employee_id: number; day: string; status: Status; arrived: string | null; reason: Reason | null; comment: string | null };

function toMark(r: MarkRow): Mark {
  return { employeeId: r.employee_id, day: r.day, status: r.status, arrived: r.arrived ? r.arrived.slice(0, 5) : null, reason: r.reason, comment: r.comment };
}

/** Сотрудники с окладом, действующим в месяце month (YYYY-MM) */
export async function getEmployees(month: string, opts: { includeInactive?: boolean } = {}): Promise<Employee[]> {
  const start = `${month}-01`;
  const rows = await sql<{ id: number; name: string; color: number; active: boolean; salary: number | null }[]>`
    SELECT e.id, e.name, e.color, e.active,
      (SELECT s.amount FROM salaries s
        WHERE s.employee_id = e.id AND s.from_month <= ${start}
        ORDER BY s.from_month DESC LIMIT 1) AS salary
    FROM employees e
    WHERE ${opts.includeInactive ? sql`true` : sql`e.active`}
    ORDER BY e.sort, e.id`;
  return rows.map((r) => ({ ...r, salary: r.salary ?? 0 }));
}

export async function getMarksForDay(day: string): Promise<Mark[]> {
  const rows = await sql<MarkRow[]>`
    SELECT employee_id, day, status, arrived::text, reason, comment FROM attendance WHERE day = ${day}`;
  return rows.map(toMark);
}

export async function getMarksForMonth(month: string): Promise<Mark[]> {
  const from = `${month}-01`;
  const to = `${month}-${String(daysInMonth(month)).padStart(2, "0")}`;
  const rows = await sql<MarkRow[]>`
    SELECT employee_id, day, status, arrived::text, reason, comment FROM attendance
    WHERE day BETWEEN ${from} AND ${to} ORDER BY day`;
  return rows.map(toMark);
}

export async function getMarksBetween(from: string, to: string): Promise<Mark[]> {
  const rows = await sql<MarkRow[]>`
    SELECT employee_id, day, status, arrived::text, reason, comment FROM attendance
    WHERE day BETWEEN ${from} AND ${to} ORDER BY day`;
  return rows.map(toMark);
}

export async function upsertMark(m: Mark): Promise<void> {
  await sql`
    INSERT INTO attendance (employee_id, day, status, arrived, reason, comment, updated_at)
    VALUES (${m.employeeId}, ${m.day}, ${m.status}, ${m.arrived}, ${m.reason}, ${m.comment}, now())
    ON CONFLICT (employee_id, day) DO UPDATE SET
      status = EXCLUDED.status, arrived = EXCLUDED.arrived, reason = EXCLUDED.reason,
      comment = EXCLUDED.comment, updated_at = now()`;
}

export async function deleteMark(employeeId: number, day: string): Promise<void> {
  await sql`DELETE FROM attendance WHERE employee_id = ${employeeId} AND day = ${day}`;
}
