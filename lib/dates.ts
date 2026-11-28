// Даты в формате YYYY-MM-DD и месяцы YYYY-MM. Часовой пояс — Алматы.
export const TZ = "Asia/Almaty";

const MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const WEEKDAYS = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];
const WEEKDAYS_SHORT = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

function parts(d: Date) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return p as Record<string, string>;
}

export function today(): string {
  const p = parts(new Date());
  return `${p.year}-${p.month}-${p.day}`;
}

export function nowTime(): string {
  const p = parts(new Date());
  return `${p.hour}:${p.minute}`;
}

export function isDate(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
}

export function isMonth(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function dayOfMonth(month: string, n: number): string {
  return `${month}-${String(n).padStart(2, "0")}`;
}

function weekday(date: string): number {
  return new Date(date + "T00:00:00Z").getUTCDay();
}

/** Пн = 0 … Вс = 6 — сколько пустых клеток перед 1-м числом в календаре */
export function leadingBlanks(month: string): number {
  return (weekday(`${month}-01`) + 6) % 7;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** «Суббота, 28 ноября» */
export function longDate(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${cap(WEEKDAYS[weekday(date)])}, ${d} ${MONTHS_GEN[m - 1]}`;
}

/** «28 ноября, сб» */
export function shortDate(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS_GEN[m - 1]}, ${WEEKDAYS_SHORT[weekday(date)]}`;
}

/** «Ноябрь 2026» */
export function monthTitle(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${cap(MONTHS[m - 1])} ${y}`;
}

/** «ноябре» для фраз вида «день в ноябре» */
export function monthPrepositional(month: string): string {
  const m = Number(month.split("-")[1]);
  const forms = ["январе", "феврале", "марте", "апреле", "мае", "июне", "июле", "августе", "сентябре", "октябре", "ноябре", "декабре"];
  return forms[m - 1];
}

// ── Расчётный период: с 16-го числа по 15-е следующего месяца, выплата 15-го ──
// Ключ периода — месяц выплаты (YYYY-MM). В периоде столько дней, сколько в месяце, где он начался.
export const PAYDAY = 15;

export function periodOf(date: string): string {
  const day = Number(date.slice(8, 10));
  return day <= PAYDAY ? monthOf(date) : shiftMonth(monthOf(date), 1);
}

export function periodRange(key: string) {
  const startMonth = shiftMonth(key, -1);
  return {
    from: dayOfMonth(startMonth, PAYDAY + 1),
    to: dayOfMonth(key, PAYDAY),
    days: daysInMonth(startMonth),
    startMonth,
  };
}

/** Все даты периода по порядку */
export function periodDays(key: string): string[] {
  const { startMonth } = periodRange(key);
  const out: string[] = [];
  for (let d = PAYDAY + 1; d <= daysInMonth(startMonth); d++) out.push(dayOfMonth(startMonth, d));
  for (let d = 1; d <= PAYDAY; d++) out.push(dayOfMonth(key, d));
  return out;
}

/** «16 ноября» */
export function dayMonth(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS_GEN[m - 1]}`;
}
