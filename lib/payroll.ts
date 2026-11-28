import "server-only";
import { getEmployees, getMarksBetween } from "./data";
import { periodDays, periodRange, today } from "./dates";
import { earnedFor, workedUnits } from "./calc";
import type { Employee, Mark } from "./types";

export type PayLine = {
  employee: Employee;
  present: number;
  half: number;
  absent: number;
  unmarked: number; // прошедшие дни периода без отметки
  units: number; // оплачиваемые дни
  rate: number;
  earned: number;
};

/** Расчёт за период с 16-го по 15-е; key — месяц выплаты YYYY-MM */
export async function getPayroll(key: string) {
  const { from, to, days, startMonth } = periodRange(key);
  const now = today();
  const all = periodDays(key);
  const passed = all.filter((d) => d <= now).length;
  const left = all.length - passed;
  // оклад берём тот, что действует в месяце начала периода
  const [employees, marks] = await Promise.all([getEmployees(startMonth), getMarksBetween(from, to)]);
  const lines: PayLine[] = employees.map((e) => {
    const own = marks.filter((m) => m.employeeId === e.id);
    const units = workedUnits(own.map((m) => m.status));
    const { rate, earned } = earnedFor(e.salary, days, units);
    return {
      employee: e,
      present: own.filter((m) => m.status === "present").length,
      half: own.filter((m) => m.status === "half").length,
      absent: own.filter((m) => m.status === "absent").length,
      unmarked: Math.max(0, passed - own.filter((m) => m.day <= now).length),
      units,
      rate,
      earned,
    };
  });
  const totals = {
    salary: lines.reduce((s, l) => s + l.employee.salary, 0),
    earned: lines.reduce((s, l) => s + l.earned, 0),
  };
  return { from, to, days, passed, left, allDays: all, employees, marks: marks as Mark[], lines, totals };
}
