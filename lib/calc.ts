// Расчёт зарплаты. Правило заказчика:
// стоимость дня = оклад / число дней в расчётном периоде (30 или 31);
// к выплате = стоимость дня × отработанные дни («пришёл» = 1, «полдня» = 0,5).
// Неявки и неотмеченные дни не оплачиваются.
import type { Status } from "./types";

export const WORKED_UNITS: Record<Status, number> = { present: 1, half: 0.5, absent: 0 };

export function dayRate(salary: number, days: number): number {
  return salary / days;
}

export function workedUnits(statuses: Status[]): number {
  return statuses.reduce((s, st) => s + WORKED_UNITS[st], 0);
}

export function earnedFor(salary: number, days: number, units: number) {
  const rate = dayRate(salary, days);
  return { rate, earned: Math.round(rate * units) };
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
