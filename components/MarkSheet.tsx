"use client";

import { useState, useTransition } from "react";
import { removeMark, saveMark } from "@/app/actions";
import { money } from "@/lib/calc";
import { nowTime, periodOf, periodRange, shortDate } from "@/lib/dates";
import { REASONS, type Mark, type Reason, type Status } from "@/lib/types";
import { ReasonIcon } from "./icons";
import { Avatar } from "./ui";

export type SheetEmployee = { id: number; name: string; color: number; salary: number };

function addMinutes(t: string, delta: number): string {
  const [h, m] = t.split(":").map(Number);
  const total = (((h * 60 + m + delta) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function genitive(name: string): string {
  // «Почему Гилмана нет?» — простое правило для мужских имён на согласную
  return /[бвгджзклмнпрстфхцчшщ]$/i.test(name) ? name + "а" : name;
}

export function MarkSheet(props: {
  employee: SheetEmployee;
  day: string;
  days: number; // дней в месяце — для подсказки о вычете
  initial: Mark | null;
  mode: "absent" | "edit";
  onClose: () => void;
}) {
  const { employee, day, days, initial, mode, onClose } = props;
  const [status, setStatus] = useState<Status>(mode === "absent" ? "absent" : initial?.status ?? "present");
  const [time, setTime] = useState(initial?.arrived ?? nowTime());
  const [reason, setReason] = useState<Reason | null>(initial?.reason ?? null);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  // стоимость дня считается по расчётному периоду (с 16-го по 15-е), в который попадает день
  const rate = employee.salary / (periodRange(periodOf(day)).days || days);
  const paid = status === "absent" ? 0 : status === "half" ? rate / 2 : rate;

  function run(fn: () => Promise<void>) {
    setError(null);
    start(async () => {
      try {
        await fn();
        onClose();
      } catch {
        setError("Не получилось сохранить. Проверьте интернет и попробуйте ещё раз.");
      }
    });
  }

  const save = () =>
    run(() => saveMark({ employeeId: employee.id, day, status, arrived: status === "absent" ? null : time, reason: status === "absent" ? reason : null, comment: status === "absent" ? comment : null }));

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={`Отметка: ${employee.name}`}>
        <div className="grab" />
        {mode === "absent" ? (
          <div style={{ fontSize: 22, fontWeight: 800 }}>Почему {genitive(employee.name)} нет?</div>
        ) : (
          <>
            <div className="person">
              <Avatar name={employee.name} color={employee.color} />
              <div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{employee.name}</div>
                <div className="hint">{shortDate(day)}</div>
              </div>
            </div>
            <div className="seg" role="radiogroup" aria-label="Статус">
              {([["present", "Пришёл"], ["half", "Полдня"], ["absent", "Не пришёл"]] as const).map(([k, l]) => (
                <button key={k} type="button" role="radio" aria-checked={status === k} className={status === k ? "on" : ""} onClick={() => setStatus(k)}>{l}</button>
              ))}
            </div>
          </>
        )}

        {status !== "absent" && (
          <>
            <div className="hint center" style={{ fontSize: 14 }}>Время прихода</div>
            <div className="time">
              <button type="button" className="step" aria-label="На 5 минут раньше" onClick={() => setTime(addMinutes(time, -5))}>−</button>
              <input type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} aria-label="Время прихода" />
              <button type="button" className="step" aria-label="На 5 минут позже" onClick={() => setTime(addMinutes(time, 5))}>+</button>
            </div>
            <div className="g3">
              <button type="button" className="ghost" onClick={() => setTime("08:00")}>08:00</button>
              <button type="button" className="ghost" onClick={() => setTime("09:00")}>09:00</button>
              <button type="button" className="ghost" onClick={() => setTime(nowTime())}>Сейчас</button>
            </div>
          </>
        )}

        {status === "absent" && (
          <>
            <div className="g2">
              {REASONS.map((r) => (
                <button key={r.key} type="button" className={`reason${reason === r.key ? " sel" : ""}`} aria-pressed={reason === r.key} onClick={() => setReason(r.key)}>
                  <ReasonIcon reason={r.key} />
                  {r.label}
                </button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="comment">Комментарий (необязательно)</label>
              <input id="comment" value={comment} maxLength={300} onChange={(e) => setComment(e.target.value)} placeholder="Например: снегопад, дорогу закрыли" />
            </div>
          </>
        )}

        <div className="card" style={{ background: status === "absent" ? "var(--nobg)" : "var(--okbg)", boxShadow: "none", display: "flex", justifyContent: "space-between", fontSize: 15 }}>
          <span>{status === "absent" ? "За этот день не оплачивается" : status === "half" ? "За полдня начислится" : "За день начислится"}</span>
          <b className={status === "absent" ? "not" : "okt"}>{money(status === "absent" ? rate : paid)}</b>
        </div>

        {error && <div className="error" role="alert">{error}</div>}
        <button type="button" className="btn primary" disabled={pending || (status === "absent" && !reason)} onClick={save}>
          {pending ? "Сохраняем…" : status === "absent" && !reason ? "Выберите причину" : "Сохранить"}
        </button>
        {initial && mode === "edit" && (
          <button type="button" className="btn" style={{ height: 44, background: "none", color: "var(--no)", fontWeight: 600, fontSize: 15 }} disabled={pending}
            onClick={() => run(() => removeMark(employee.id, day))}>
            Убрать отметку
          </button>
        )}
        <button type="button" className="btn" style={{ height: 44, background: "none", color: "var(--muted)", fontWeight: 600, fontSize: 15 }} onClick={onClose}>
          Отмена
        </button>
      </div>
    </>
  );
}
