import Link from "next/link";
import { getEmployees } from "@/lib/data";
import { daysInMonth, monthOf, monthPrepositional, today } from "@/lib/dates";
import { IconBack } from "@/components/icons";
import { logout } from "../login/actions";
import StaffClient from "./StaffClient";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const month = monthOf(today());
  const employees = await getEmployees(month, { includeInactive: true });
  return (
    <main className="app">
      <div className="top">
        <Link href="/" className="date" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><IconBack size={14} /> Назад</Link>
        <div className="h"><h1>Сотрудники</h1></div>
      </div>
      <StaffClient employees={employees} days={daysInMonth(month)} monthIn={monthPrepositional(month)} />
      <form action={logout} style={{ padding: "0 16px 40px" }}>
        <button className="btn secondary" style={{ color: "var(--muted)" }}>Выйти из приложения</button>
      </form>
    </main>
  );
}
