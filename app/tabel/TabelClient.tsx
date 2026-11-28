"use client";

import Link from "next/link";
import { useState } from "react";
import { longDate } from "@/lib/dates";
import type { Employee, Mark } from "@/lib/types";
import { MarkSheet } from "@/components/MarkSheet";
import { MonthCalendar } from "@/components/MonthCalendar";
import { Avatar, MarkChip } from "@/components/ui";
import { IconNext } from "@/components/icons";

export default function TabelClient(props: { month: string; today: string; days: number; employees: Employee[]; marks: Mark[]; initialDay: string | null }) {
  const { month, today, days, employees, marks, initialDay } = props;
  const [selected, setSelected] = useState<string | null>(initialDay);
  const [editing, setEditing] = useState<Employee | null>(null);

  const byDay = new Map<string, Map<number, Mark>>();
  for (const m of marks) {
    if (!byDay.has(m.day)) byDay.set(m.day, new Map());
    byDay.get(m.day)!.set(m.employeeId, m);
  }

  function classFor(day: string): string {
    const dm = byDay.get(day);
    if (!dm || dm.size === 0) return "";
    const list = employees.map((e) => dm.get(e.id)).filter(Boolean) as Mark[];
    if (list.some((m) => m.status === "absent")) return "dNo";
    if (list.some((m) => m.status === "half")) return "dHalf";
    return list.length >= employees.length ? "dOk" : "dEmpty";
  }

  const dayMarks = selected ? byDay.get(selected) ?? new Map<number, Mark>() : null;

  return (
    <div className="body">
      <div className="card">
        <MonthCalendar month={month} today={today} selected={selected} classFor={classFor} onPick={setSelected} />
      </div>
      <div className="legend">
        <span><i style={{ background: "var(--okbg)", border: "1px solid #A7D9C7" }} />все пришли</span>
        <span><i style={{ background: "var(--no)" }} />была неявка</span>
        <span><i style={{ background: "var(--halfbg)", border: "1px solid #EBCB80" }} />полдня</span>
        <span><i style={{ background: "var(--soft)" }} />отмечены не все</span>
      </div>

      {selected && dayMarks && (
        <div className="card" style={{ paddingBottom: 4 }}>
          <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 2 }}>{longDate(selected)}</div>
          {employees.map((e) => (
            <button key={e.id} type="button" className="line" onClick={() => setEditing(e)}>
              <span className="person"><Avatar name={e.name} color={e.color} />{e.name}</span>
              <MarkChip mark={dayMarks.get(e.id)} />
            </button>
          ))}
          <div className="hint" style={{ padding: "6px 0 8px" }}>Нажмите на строку, чтобы отметить или исправить</div>
        </div>
      )}

      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        {employees.map((e) => (
          <Link key={e.id} href={`/tabel/${e.id}?m=${month}`} className="line">
            <span className="person"><Avatar name={e.name} color={e.color} />Календарь: {e.name}</span>
            <IconNext />
          </Link>
        ))}
      </div>

      {editing && selected && (
        <MarkSheet
          key={`${editing.id}-${selected}`}
          employee={editing}
          day={selected}
          days={days}
          initial={dayMarks?.get(editing.id) ?? null}
          mode="edit"
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
