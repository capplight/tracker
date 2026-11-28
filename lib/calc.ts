// Расчёт зарплаты. Правило заказчика:
// стоимость дня = оклад / число календарных дней месяца;
// «не пришёл» вычитает 1 день, «полдня» — 0,5 дня; неотмеченные дни не вычитаются.
import type { Status } from "./types";

export const MISSED_UNITS: Record<Status, number> = { present: 0, half: 0.5, absent: 1 };

export function dayRate(salary: number, days: number): number {
  return salary / days;
}

export function missedUnits(statuses: Status[]): number {
  return statuses.reduce((s, st) => s + MISSED_UNITS[st], 0);
}

export function payFor(salary: number, days: number, units: number) {
  const rate = dayRate(salary, days);
  const deduction = Math.round(rate * units);
  return { rate, deduction, pay: salary - deduction };
}

export function money(n: number): string {
  return Math.round(n).toLocaleString("ru-RU").replace(/ | /g, " ") + " ₸";
}

export function num(n: number): string {
  return Math.round(n).toLocaleString("ru-RU").replace(/ | /g, " ");
}

/** «1 день», «2 дня», «5 дней», «0,5 дня» */
export function daysWord(n: number): string {
  if (!Number.isInteger(n)) return `${String(n).replace(".", ",")} дня`;
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} день`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} дня`;
  return `${n} дней`;
}

/** «1 неявка», «2 неявки», «5 неявок» */
export function missesWord(n: number): string {
  if (!Number.isInteger(n)) return `${String(n).replace(".", ",")} неявки`;
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} неявка`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} неявки`;
  return `${n} неявок`;
}
