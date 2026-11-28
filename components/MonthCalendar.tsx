import { dayOfMonth, daysInMonth, leadingBlanks } from "@/lib/dates";

const WEEK = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

/** Сетка месяца. classFor возвращает класс заливки дня; onPick — если день можно выбрать. */
export function MonthCalendar(props: {
  month: string;
  today: string;
  selected?: string | null;
  classFor: (day: string) => string;
  onPick?: (day: string) => void;
}) {
  const { month, today, selected, classFor, onPick } = props;
  const n = daysInMonth(month);
  const cells = [];
  for (let i = 0; i < leadingBlanks(month); i++) cells.push(<div key={`b${i}`} />);
  for (let d = 1; d <= n; d++) {
    const day = dayOfMonth(month, d);
    const future = day > today;
    const cls = ["dd", future ? "dFut" : classFor(day), day === today ? "dToday" : "", selected === day ? "dSel" : ""].join(" ");
    cells.push(
      onPick && !future ? (
        <button key={day} type="button" className={cls} onClick={() => onPick(day)} aria-pressed={selected === day} aria-label={`${d} число`}>{d}</button>
      ) : (
        <div key={day} className={cls}>{d}</div>
      ),
    );
  }
  return (
    <div className="cal">
      {WEEK.map((w) => <div key={w} className="w">{w}</div>)}
      {cells}
    </div>
  );
}
