import ExcelJS from "exceljs";
import { cookies } from "next/headers";
import { getPayroll } from "@/lib/payroll";
import { dayOfMonth, isMonth, monthOf, monthTitle, today } from "@/lib/dates";
import { SESSION_COOKIE, verifySessionValue } from "@/lib/session";
import { REASON_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await verifySessionValue((await cookies()).get(SESSION_COOKIE)?.value))) {
    return new Response("Нужно войти", { status: 401 });
  }
  const m = new URL(req.url).searchParams.get("m");
  const month = isMonth(m) ? m : monthOf(today());
  const { days, employees, marks, lines, totals } = await getPayroll(month);

  const wb = new ExcelJS.Workbook();
  const money = "#,##0";

  // Лист 1: зарплата
  const ws = wb.addWorksheet("Зарплата");
  ws.addRow([`Зарплата — ${monthTitle(month)} (${days} дн.)`]).font = { bold: true, size: 14 };
  ws.addRow([]);
  const head = ws.addRow(["Сотрудник", "Оклад", "Стоимость дня", "Пришёл", "Полдня", "Не пришёл", "Вычет, дней", "Вычет", "К выплате"]);
  head.font = { bold: true };
  for (const l of lines) {
    ws.addRow([l.employee.name, l.employee.salary, Math.round(l.rate), l.present, l.half, l.absent, l.units, l.deduction, l.pay]);
  }
  const tot = ws.addRow(["Итого", totals.salary, null, null, null, null, null, totals.deduction, totals.pay]);
  tot.font = { bold: true };
  ws.columns.forEach((c, i) => {
    c.width = i === 0 ? 18 : 14;
    if ([1, 2, 7, 8].includes(i)) c.numFmt = money;
  });

  // Лист 2: табель
  const ts = wb.addWorksheet("Табель");
  const dayCols = Array.from({ length: days }, (_, i) => i + 1);
  const th = ts.addRow(["Сотрудник", ...dayCols]);
  th.font = { bold: true };
  const byKey = new Map(marks.map((x) => [`${x.employeeId}|${x.day}`, x]));
  for (const e of employees) {
    const row = ts.addRow([
      e.name,
      ...dayCols.map((d) => {
        const x = byKey.get(`${e.id}|${dayOfMonth(month, d)}`);
        if (!x) return "";
        return x.status === "present" ? "Я" : x.status === "half" ? "½" : "Н";
      }),
    ]);
    dayCols.forEach((d, i) => {
      const x = byKey.get(`${e.id}|${dayOfMonth(month, d)}`);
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
  for (let i = 2; i <= days + 1; i++) ts.getColumn(i).width = 4.5;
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
  const filename = `zarplata-${month}.xlsx`;
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
