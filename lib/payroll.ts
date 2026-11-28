import "server-only";
import { getEmployees, getMarksForMonth } from "./data";
import { daysInMonth } from "./dates";
import { missedUnits, payFor } from "./calc";
import type { Employee, Mark } from "./types";

export type PayLine = {
  employee: Employee;
  absent: number;
  half: number;
  present: number;
  units: number;
  rate: number;
  deduction: number;
  pay: number;
};

export async function getPayroll(month: string) {
  const days = daysInMonth(month);
  const [employees, marks] = await Promise.all([getEmployees(month), getMarksForMonth(month)]);
  const lines: PayLine[] = employees.map((e) => {
    const own = marks.filter((m) => m.employeeId === e.id);
    const units = missedUnits(own.map((m) => m.status));
    const { rate, deduction, pay } = payFor(e.salary, days, units);
    return {
      employee: e,
      absent: own.filter((m) => m.status === "absent").length,
      half: own.filter((m) => m.status === "half").length,
      present: own.filter((m) => m.status === "present").length,
      units,
      rate,
      deduction,
      pay,
    };
  });
  const totals = {
    salary: lines.reduce((s, l) => s + l.employee.salary, 0),
    deduction: lines.reduce((s, l) => s + l.deduction, 0),
    pay: lines.reduce((s, l) => s + l.pay, 0),
  };
  return { days, employees, marks: marks as Mark[], lines, totals };
}
