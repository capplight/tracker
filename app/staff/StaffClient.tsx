"use client";

import { useActionState, useState, useTransition } from "react";
import { addEmployee, setActive, updateEmployee } from "./actions";
import { money } from "@/lib/calc";
import type { Employee } from "@/lib/types";
import { Avatar } from "@/components/ui";

function EditForm({ e, onDone }: { e: Employee; onDone: () => void }) {
  const [error, action, pending] = useActionState(async (p: string | null, f: FormData) => {
    const r = await updateEmployee(p, f);
    if (!r) onDone();
    return r;
  }, null);
  const [toggling, start] = useTransition();
  return (
    <form action={action} style={{ display: "flex", flexDirection: "column", gap: 12, padding: "4px 0 14px" }}>
      <input type="hidden" name="id" value={e.id} />
      <div className="field"><label htmlFor={`n${e.id}`}>Имя</label><input id={`n${e.id}`} name="name" defaultValue={e.name} required maxLength={40} /></div>
      <div className="field">
        <label htmlFor={`s${e.id}`}>Оклад на руки, ₸ в месяц</label>
        <input id={`s${e.id}`} name="salary" defaultValue={e.salary} inputMode="numeric" required />
        <span className="hint">Новый оклад начнёт действовать с этого месяца, прошлые месяцы не пересчитываются</span>
      </div>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="g2">
        <button type="button" className="btn secondary" onClick={onDone}>Отмена</button>
        <button className="btn primary" style={{ height: 52 }} disabled={pending}>{pending ? "…" : "Сохранить"}</button>
      </div>
      <button type="button" className="btn" disabled={toggling}
        style={{ height: 40, background: "none", color: e.active ? "var(--no)" : "var(--ok)", fontSize: 14, fontWeight: 600 }}
        onClick={() => start(async () => { await setActive(e.id, !e.active); onDone(); })}>
        {e.active ? "Скрыть (больше не работает)" : "Вернуть в список"}
      </button>
    </form>
  );
}

export default function StaffClient({ employees, days, monthIn }: { employees: Employee[]; days: number; monthIn: string }) {
  const [editing, setEditing] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [addError, addAction, adding_] = useActionState(async (p: string | null, f: FormData) => {
    const r = await addEmployee(p, f);
    if (!r) setAdding(false); // добавлен — закрываем форму
    return r;
  }, null);

  const active = employees.filter((e) => e.active);
  const hidden = employees.filter((e) => !e.active);

  const row = (e: Employee) => (
    <div key={e.id}>
      <button type="button" className="line" onClick={() => setEditing(editing === e.id ? null : e.id)} aria-expanded={editing === e.id}>
        <span className="person">
          <Avatar name={e.name} color={e.color} />
          <span><b>{e.name}</b><br /><span className="hint">день в {monthIn} — {money(e.salary / days)}</span></span>
        </span>
        <b style={{ whiteSpace: "nowrap" }}>{money(e.salary)}</b>
      </button>
      {editing === e.id && <EditForm e={e} onDone={() => setEditing(null)} />}
    </div>
  );

  return (
    <div className="body" style={{ paddingBottom: 16 }}>
      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        {active.length ? active.map(row) : <div className="hint" style={{ padding: "12px 0" }}>Список пуст</div>}
      </div>
      <div className="hint center">Нажмите на сотрудника, чтобы изменить имя или оклад</div>

      {!adding ? (
        <button type="button" className="btn" style={{ height: 56, background: "#fff", border: "1.5px dashed #9AA3AF", color: "var(--ink)", width: "100%", fontSize: 16 }} onClick={() => setAdding(true)}>
          + Добавить сотрудника
        </button>
      ) : (
        <form action={addAction} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontWeight: 700 }}>Новый сотрудник</div>
          <div className="field"><label htmlFor="new-name">Имя</label><input id="new-name" name="name" placeholder="Например: Ержан" required maxLength={40} /></div>
          <div className="field"><label htmlFor="new-salary">Оклад на руки, ₸ в месяц</label><input id="new-salary" name="salary" placeholder="300000" inputMode="numeric" required /></div>
          {addError && <div className="error" role="alert">{addError}</div>}
          <div className="g2">
            <button type="button" className="btn secondary" onClick={() => setAdding(false)}>Отмена</button>
            <button className="btn primary" style={{ height: 52 }} disabled={adding_}>{adding_ ? "…" : "Добавить"}</button>
          </div>
        </form>
      )}

      {hidden.length > 0 && (
        <>
          <div className="hint" style={{ marginTop: 8 }}>Скрытые (не показываются в отметке и зарплате)</div>
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4, opacity: 0.8 }}>{hidden.map(row)}</div>
        </>
      )}
    </div>
  );
}
