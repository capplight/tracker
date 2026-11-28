"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { markRestPresent, saveMark } from "./actions";
import { longDate, nowTime } from "@/lib/dates";
import { REASON_LABEL, type Employee, type Mark } from "@/lib/types";
import { IconBack, IconCheck, IconUsers, IconX } from "@/components/icons";
import { MarkSheet } from "@/components/MarkSheet";
import { Avatar, MarkChip } from "@/components/ui";

type Sheet = { employee: Employee; mode: "absent" | "edit" } | null;

function summary(employees: Employee[], byId: Map<number, Mark>): string {
  const ms = employees.map((e) => byId.get(e.id)).filter(Boolean) as Mark[];
  const came = ms.filter((m) => m.status === "present").length;
  const half = ms.filter((m) => m.status === "half").length;
  const absent = ms.filter((m) => m.status === "absent");
  const parts = [`Пришли ${came}`];
  if (half) parts.push(`полдня ${half}`);
  if (absent.length) {
    const reasons = [...new Set(absent.map((m) => (m.reason ? REASON_LABEL[m.reason].toLowerCase() : "без причины")))];
    parts.push(`нет ${absent.length} — ${reasons.join(", ")}`);
  } else parts.push("неявок нет");
  return parts.join(", ");
}

export default function TodayClient(props: { day: string; isToday: boolean; days: number; employees: Employee[]; marks: Mark[] }) {
  const { day, isToday, days, employees, marks } = props;
  const byId = new Map(marks.map((m) => [m.employeeId, m]));
  const unmarked = employees.filter((e) => !byId.has(e.id));
  const allDone = employees.length > 0 && unmarked.length === 0;
  const [sheet, setSheet] = useState<Sheet>(null);
  const [busy, setBusy] = useState<number | "all" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  function run(key: number | "all", fn: () => Promise<void>) {
    setBusy(key);
    setError(null);
    start(async () => {
      try {
        await fn();
      } catch {
        setError("Не получилось сохранить. Проверьте интернет и попробуйте ещё раз.");
      } finally {
        setBusy(null);
      }
    });
  }

  return (
    <>
      <div className="top">
        <div className="date">{longDate(day)}{isToday ? "" : " · прошлый день"}</div>
        <div className="h">
          <h1>{allDone ? "Сегодня" : "Кто пришёл?"}</h1>
          <Link href="/staff" className="icon-btn" aria-label="Сотрудники и оклады"><IconUsers /></Link>
        </div>
        {!allDone && employees.length > 0 && (
          <div style={{ marginTop: 6 }}><span className="pill">Отмечено {employees.length - unmarked.length} из {employees.length}</span></div>
        )}
      </div>

      <div className="body">
        {!isToday && (
          <Link href="/" className="ghost" style={{ display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start" }}><IconBack /> К сегодняшнему дню</Link>
        )}
        {employees.length === 0 && (
          <div className="card">
            <div className="nm">Сотрудников пока нет</div>
            <p className="hint">Добавьте их на странице «Сотрудники».</p>
            <Link href="/staff" className="btn primary" style={{ height: 52 }}>Добавить сотрудника</Link>
          </div>
        )}

        {error && <div className="error" role="alert">{error}</div>}

        {allDone ? (
          <>
            <div className="card done">
              <div className="ring"><IconCheck size={40} /></div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>Все отмечены</div>
              <div className="mut">{summary(employees, byId)}</div>
            </div>
            <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
              {employees.map((e) => (
                <button key={e.id} type="button" className="line" onClick={() => setSheet({ employee: e, mode: "edit" })}>
                  <span className="person"><Avatar name={e.name} color={e.color} />{e.name}</span>
                  <MarkChip mark={byId.get(e.id)} />
                </button>
              ))}
            </div>
            <div className="hint center">Нажмите на строку, чтобы исправить</div>
          </>
        ) : (
          <>
            {employees.map((e) => {
              const m = byId.get(e.id);
              if (m) {
                return (
                  <div key={e.id} className="card person">
                    <Avatar name={e.name} color={e.color} />
                    <div className="grow">
                      <div className="nm">{e.name}</div>
                      {m.status === "present" && <div className="st okt">Пришёл{m.arrived ? ` в ${m.arrived}` : ""}</div>}
                      {m.status === "half" && <div className="st halft">Полдня{m.arrived ? ` · с ${m.arrived}` : ""}</div>}
                      {m.status === "absent" && <div className="st not">Нет · {m.reason ? REASON_LABEL[m.reason] : "без причины"}</div>}
                    </div>
                    <button type="button" className="ghost" onClick={() => setSheet({ employee: e, mode: "edit" })}>Изменить</button>
                  </div>
                );
              }
              return (
                <div key={e.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="person"><Avatar name={e.name} color={e.color} /><div className="nm">{e.name}</div></div>
                  <div className="g2">
                    <button type="button" className="btn yes" disabled={busy !== null}
                      onClick={() => run(e.id, () => saveMark({ employeeId: e.id, day, status: "present", arrived: nowTime() }))}>
                      <IconCheck /> {busy === e.id ? "…" : "Пришёл"}
                    </button>
                    <button type="button" className="btn noB" disabled={busy !== null} onClick={() => setSheet({ employee: e, mode: "absent" })}>
                      <IconX /> Нет
                    </button>
                  </div>
                </div>
              );
            })}
            {unmarked.length > 1 && (
              <>
                <button type="button" className="btn primary" disabled={busy !== null}
                  onClick={() => run("all", () => markRestPresent(day, unmarked.map((e) => e.id), nowTime()))}>
                  {busy === "all" ? "Отмечаем…" : employees.length === unmarked.length ? "Все пришли" : "Все остальные пришли"}
                </button>
                <div className="hint center">Время прихода подставится текущее — его можно поправить</div>
              </>
            )}
          </>
        )}
      </div>

      {sheet && (
        <MarkSheet
          key={`${sheet.employee.id}-${sheet.mode}`}
          employee={sheet.employee}
          day={day}
          days={days}
          initial={byId.get(sheet.employee.id) ?? null}
          mode={sheet.mode}
          onClose={() => setSheet(null)}
        />
      )}
    </>
  );
}
