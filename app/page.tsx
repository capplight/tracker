import { getEmployees, getMarksForDay } from "@/lib/data";
import { daysInMonth, isDate, monthOf, today } from "@/lib/dates";
import { Nav } from "@/components/ui";
import TodayClient from "./TodayClient";

export const dynamic = "force-dynamic";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const now = today();
  const day = isDate(d) && d <= now ? d : now;
  const month = monthOf(day);
  const [employees, marks] = await Promise.all([getEmployees(month), getMarksForDay(day)]);
  return (
    <main className="app">
      <TodayClient day={day} isToday={day === now} days={daysInMonth(month)} employees={employees} marks={marks} />
      <Nav on="today" />
    </main>
  );
}
