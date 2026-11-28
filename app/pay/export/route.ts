import ExcelJS from "exceljs";
import { cookies } from "next/headers";
import { getPayroll } from "@/lib/payroll";
import { dayMonth, isMonth, periodOf, today } from "@/lib/dates";
import { SESSION_COOKIE, verifySessionValue } from "@/lib/session";
import { REASON_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await verifySessionValue((await cookies()).get(SESSION_COOKIE)?.value))) {
    return new Response("Нужно войти", { status: 401 });
  }
  const p = new URL(req.url).searchParams.get("p");
  const key = isMonth(p) ? p : periodOf(today());
  const { from, to, days, allDays, employees, marks, lines, totals } = await getPayroll(key);

  const wb = new ExcelJS.Workbook();
  const money = "#,##0";

  // Лист 1: зарплата за период
  const ws = wb.addWorksheet("Зарплата");
  ws.addRow([`Зарплата за ${dayMonth(from)} – ${dayMonth(to)} (${days} дн.), выплата ${dayMonth(to)}`]).font = { bold: true, size: 14 };
  ws.addRow(["Платим за отмеченные явки: стоимость дня × отработанные дни, полдня = 0,5"]);
  ws.addRow([]);
  ws.addRow(["Сотрудник", "Оклад", "Стоимость дня", "Пришёл", "Полдня", "Не пришёл", "Не отмечено", "Отработано, дней", "К выплате"]).font = { bold: true };
  for (const l of lines) {
    ws.addRow([l.employee.name, l.employee.salary, Math.round(l.rate), l.present, l.half, l.absent, l.unmarked, l.units, l.earned]);
  }
  ws.addRow(["Итого", totals.salary, null, null, null, null, null, null, totals.earned]).font = { bold: true };
  ws.columns.forEach((c, i) => {
    c.width = i === 0 ? 18 : 14;
    if ([1, 2, 8].includes(i)) c.numFmt = money;
  });

  // Лист 2: табель за период
  const ts = wb.addWorksheet("Табель");
  ts.addRow(["Сотрудник", ...allDays.map((d) => `${Number(d.slice(8))}.${d.slice(5, 7)}`)]).font = { bold: true };
  const byKey = new Map(marks.map((x) => [`${x.employeeId}|${x.day}`, x]));
  for (const e of employees) {
    const row = ts.addRow([
      e.name,
      ...allDays.map((d) => {
        const x = byKey.get(`${e.id}|${d}`);
        return !x ? "" : x.status === "present" ? "Я" : x.status === "half" ? "½" : "Н";
      }),
    ]);
    allDays.forEach((d, i) => {
      const x = byKey.get(`${e.id}|${d}`);
      const cell = row.getCell(i + 2);
      cell.alignment = { horizontal: "center" };
      if (x) {
        const color = x.status === "present" ? "FFE3F4EE" : x.status === "half" ? "FFFDF1D6" : "FFFDE8E6";
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: color } };
        if (x.status === "absent" && x.reason) cell.note = REASON_LABEL[x.reason] + (x.comment ? `: ${x.comment}` : "");
      }
    });
  }
  ts.getColumn(1).width = 18;
  for (let i = 2; i <= allDays.length + 1; i++) ts.getColumn(i).width = 6;
  ts.addRow([]);
  ts.addRow(["Я — пришёл, ½ — полдня, Н — не пришёл (причина в примечании к ячейке)"]);

  // Лист 3: неявки
  const ns = wb.addWorksheet("Неявки");
  ns.addRow(["Дата", "Сотрудник", "Статус", "Причина", "Комментарий"]).font = { bold: true };
  const names = new Map(employees.map((e) => [e.id, e.name]));
  for (const x of marks.filter((x) => x.status !== "present")) {
    ns.addRow([x.day, names.get(x.employeeId) ?? "", x.status === "half" ? "Полдня" : "Не пришёл", x.reason ? REASON_LABEL[x.reason] : "", x.comment ?? ""]);
  }
  ns.columns.forEach((c, i) => (c.width = [12, 18, 12, 16, 40][i]));

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="zarplata-${key}-15.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
