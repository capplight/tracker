import Link from "next/link";
import { getPayroll } from "@/lib/payroll";
import { isMonth, monthOf, monthTitle, shiftMonth, today } from "@/lib/dates";
import { daysWord, missesWord, money, num } from "@/lib/calc";
import { IconBack, IconNext } from "@/components/icons";
import { Avatar, Nav } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PayPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const month = isMonth(m) ? m : monthOf(today());
  const { days, lines, totals } = await getPayroll(month);

  return (
    <main className="app">
      <div className="top">
        <div className="date">Зарплата</div>
        <div className="h">
          <h1>{monthTitle(month)}</h1>
          <span style={{ display: "flex", gap: 8 }}>
            <Link className="icon-btn" href={`/pay?m=${shiftMonth(month, -1)}`} aria-label="Предыдущий месяц"><IconBack /></Link>
            <Link className="icon-btn" href={`/pay?m=${shiftMonth(month, 1)}`} aria-label="Следующий месяц"><IconNext /></Link>
          </span>
        </div>
      </div>
      <div className="body">
        <div className="card dark">
          <div style={{ fontSize: 14, opacity: 0.75 }}>К выплате всем</div>
          <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -0.5 }}>{money(totals.pay)}</div>
          <div style={{ fontSize: 13, opacity: 0.75 }}>оклады {money(totals.salary)} · вычеты {money(totals.deduction)} · {daysWord(days)}</div>
          <a href={`/pay/export?m=${month}`} className="btn" style={{ marginTop: 10, height: 40, padding: "0 14px", background: "rgba(255,255,255,.14)", color: "#fff", fontSize: 14, fontWeight: 600, display: "inline-flex" }}>
            Скачать Excel
          </a>
        </div>

        {lines.map((l) => (
          <div key={l.employee.id} className="card" style={{ padding: "10px 14px" }}>
            <div className="person" style={{ marginBottom: 2 }}>
              <Avatar name={l.employee.name} color={l.employee.color} />
              <div className="nm grow">{l.employee.name}</div>
              {l.units > 0 ? <span className="chip no">{missesWord(l.units)}</span> : <span className="chip ok">без неявок</span>}
            </div>
            <div className="kv"><span>Оклад</span><span>{money(l.employee.salary)}</span></div>
            <div className="kv"><span>Стоимость дня</span><span>{money(l.rate)}</span></div>
            {l.units > 0 && (
              <div className="kv">
                <span>Вычет: {String(l.units).replace(".", ",")} × {num(l.rate)}{l.half ? ` (полдня: ${l.half})` : ""}</span>
                <span className="not">−{money(l.deduction)}</span>
              </div>
            )}
            <div className="kv total"><span>К выплате</span><span>{money(l.pay)}</span></div>
          </div>
        ))}
        {lines.length === 0 && <div className="card hint">Сотрудников нет.</div>}
        <div className="hint center">Стоимость дня = оклад / {days}. Неявка вычитает день, полдня — половину.</div>
      </div>
      <Nav on="pay" />
    </main>
  );
}
