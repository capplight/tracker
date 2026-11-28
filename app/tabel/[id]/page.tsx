import Link from "next/link";
import { notFound } from "next/navigation";
import { getEmployees, getMarksForMonth } from "@/lib/data";
import { daysInMonth, isMonth, monthOf, monthTitle, shiftMonth, shortDate, today } from "@/lib/dates";
import { missedUnits, money, payFor } from "@/lib/calc";
import { REASON_LABEL } from "@/lib/types";
import { IconBack, IconNext } from "@/components/icons";
import { MonthCalendar } from "@/components/MonthCalendar";
import { Avatar, MarkChip, Nav } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function EmployeeCalendar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  const { id } = await params;
  const { m } = await searchParams;
  const now = today();
  const month = isMonth(m) ? m : monthOf(now);
  const employees = await getEmployees(month, { includeInactive: true });
  const emp = employees.find((e) => e.id === Number(id));
  if (!emp) notFound();
  const marks = (await getMarksForMonth(month)).filter((x) => x.employeeId === emp.id);
  const byDay = new Map(marks.map((x) => [x.day, x]));

  const present = marks.filter((x) => x.status === "present").length;
  const half = marks.filter((x) => x.status === "half").length;
  const absent = marks.filter((x) => x.status === "absent").length;
  const units = missedUnits(marks.map((x) => x.status));
  const { deduction } = payFor(emp.salary, daysInMonth(month), units);
  const misses = marks.filter((x) => x.status !== "present");

  const cls = (day: string) => {
    const x = byDay.get(day);
    if (!x) return "";
    return x.status === "absent" ? "dNo" : x.status === "half" ? "dHalf" : "dOk";
  };

  return (
    <main className="app">
      <div className="top">
        <Link href={`/tabel?m=${month}`} className="date" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><IconBack size={14} /> Табель</Link>
        <div className="h">
          <span className="person"><Avatar name={emp.name} color={emp.color} /><h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{emp.name}</h1></span>
        </div>
      </div>
      <div className="body">
        <div className="stats">
          <div className="stat"><b className="okt">{present}</b><span>пришёл{half ? ` · полдня ${half}` : ""}</span></div>
          <div className="stat"><b className="not">{absent}</b><span>не пришёл</span></div>
          <div className="stat"><b>{deduction ? `−${money(deduction).replace(" ₸", "")}` : "0"}</b><span>вычет, ₸</span></div>
        </div>
        <div className="card">
          <div className="h" style={{ marginBottom: 8 }}>
            <b>{monthTitle(month)}</b>
            <span style={{ display: "flex", gap: 6 }}>
              <Link className="icon-btn" style={{ width: 36, height: 36 }} href={`/tabel/${emp.id}?m=${shiftMonth(month, -1)}`} aria-label="Предыдущий месяц"><IconBack size={16} /></Link>
              <Link className="icon-btn" style={{ width: 36, height: 36 }} href={`/tabel/${emp.id}?m=${shiftMonth(month, 1)}`} aria-label="Следующий месяц"><IconNext size={16} /></Link>
            </span>
          </div>
          <MonthCalendar month={month} today={now} classFor={cls} />
        </div>
        <div className="card" style={{ paddingBottom: 4 }}>
          <div style={{ fontWeight: 700 }}>Неявки и полдня</div>
          {misses.length === 0 && <div className="hint" style={{ padding: "8px 0 10px" }}>В этом месяце неявок нет</div>}
          {misses.map((x) => (
            <Link key={x.day} href={`/tabel?m=${month}&d=${x.day}`} className="line">
              <span>
                {shortDate(x.day)}
                {x.comment && <><br /><span className="hint">{x.comment}</span></>}
              </span>
              {x.status === "absent" ? <span className="chip no">{x.reason ? REASON_LABEL[x.reason] : "не пришёл"}</span> : <MarkChip mark={x} />}
            </Link>
          ))}
        </div>
      </div>
      <Nav on="tabel" />
    </main>
  );
}
