import Link from "next/link";
import { getEmployees, getMarksForMonth } from "@/lib/data";
import { daysInMonth, isDate, isMonth, monthOf, monthTitle, shiftMonth, today } from "@/lib/dates";
import { IconBack, IconNext } from "@/components/icons";
import { Nav } from "@/components/ui";
import TabelClient from "./TabelClient";

export const dynamic = "force-dynamic";

export default async function TabelPage({ searchParams }: { searchParams: Promise<{ m?: string; d?: string }> }) {
  const { m, d } = await searchParams;
  const now = today();
  const month = isMonth(m) ? m : monthOf(now);
  const [employees, marks] = await Promise.all([getEmployees(month), getMarksForMonth(month)]);
  const initial = isDate(d) && monthOf(d) === month && d <= now ? d : monthOf(now) === month ? now : null;
  return (
    <main className="app">
      <div className="top">
        <div className="date">Табель</div>
        <div className="h">
          <h1>{monthTitle(month)}</h1>
          <span style={{ display: "flex", gap: 8 }}>
            <Link className="icon-btn" href={`/tabel?m=${shiftMonth(month, -1)}`} aria-label="Предыдущий месяц"><IconBack /></Link>
            <Link className="icon-btn" href={`/tabel?m=${shiftMonth(month, 1)}`} aria-label="Следующий месяц"><IconNext /></Link>
          </span>
        </div>
      </div>
      <TabelClient key={month} month={month} today={now} days={daysInMonth(month)} employees={employees} marks={marks} initialDay={initial} />
      <Nav on="tabel" />
    </main>
  );
}
