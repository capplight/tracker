import Link from "next/link";
import { getPayroll } from "@/lib/payroll";
import { dayMonth, isMonth, periodOf, shiftMonth, today } from "@/lib/dates";
import { daysWord, money, num } from "@/lib/calc";
import { IconBack, IconNext } from "@/components/icons";
import { Avatar, Nav } from "@/components/ui";

export const dynamic = "force-dynamic";

const units = (n: number) => String(n).replace(".", ",");

export default async function PayPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  const key = isMonth(p) ? p : periodOf(today());
  const { from, to, days, passed, left, lines, totals } = await getPayroll(key);

  return (
    <main className="app">
      <div className="top">
        <div className="date">Зарплата · выплата {dayMonth(to)}</div>
        <div className="h">
          <h1 style={{ fontSize: 24 }}>{dayMonth(from)} – {dayMonth(to)}</h1>
          <span style={{ display: "flex", gap: 8 }}>
            <Link className="icon-btn" href={`/pay?p=${shiftMonth(key, -1)}`} aria-label="Предыдущий период"><IconBack /></Link>
            <Link className="icon-btn" href={`/pay?p=${shiftMonth(key, 1)}`} aria-label="Следующий период"><IconNext /></Link>
          </span>
        </div>
      </div>
      <div className="body">
        <div className="card dark">
          <div style={{ fontSize: 14, opacity: 0.75 }}>К выплате {dayMonth(to)}</div>
          <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -0.5 }}>{money(totals.earned)}</div>
          <div style={{ fontSize: 13, opacity: 0.75 }}>
            {daysWord(days)} в периоде · {left > 0 ? `прошло ${passed}, осталось ${left}` : passed === 0 ? "период ещё не начался" : "период закрыт"}
          </div>
          <a href={`/pay/export?p=${key}`} className="btn" style={{ marginTop: 10, height: 40, padding: "0 14px", background: "rgba(255,255,255,.14)", color: "#fff", fontSize: 14, fontWeight: 600, display: "inline-flex" }}>
            Скачать Excel
          </a>
        </div>

        {lines.map((l) => (
          <div key={l.employee.id} className="card" style={{ padding: "10px 14px" }}>
            <div className="person" style={{ marginBottom: 2 }}>
              <Avatar name={l.employee.name} color={l.employee.color} />
              <div className="nm grow">{l.employee.name}</div>
              <span className="chip ok">отработано {units(l.units)}</span>
            </div>
            <div className="kv"><span>Оклад за период</span><span>{money(l.employee.salary)}</span></div>
            <div className="kv"><span>Стоимость дня</span><span>{money(l.rate)}</span></div>
            <div className="kv">
              <span>Отработано: {units(l.units)} × {num(l.rate)}{l.half ? ` (полдня: ${l.half})` : ""}</span>
              <span className="okt">{money(l.earned)}</span>
            </div>
            {l.absent > 0 && <div className="kv"><span>Не пришёл</span><span className="not">{daysWord(l.absent)}</span></div>}
            {l.unmarked > 0 && <div className="kv"><span>Не отмечено</span><span className="mut">{daysWord(l.unmarked)}</span></div>}
            <div className="kv total"><span>К выплате</span><span>{money(l.earned)}</span></div>
          </div>
        ))}
        {lines.length === 0 && <div className="card hint">Сотрудников нет.</div>}
        <div className="hint center">
          Платим только за отмеченные явки: стоимость дня (оклад / {days}) × отработанные дни, полдня — половина. Оклады всех за полный период — {money(totals.salary)}.
        </div>
      </div>
      <Nav on="pay" />
    </main>
  );
}
