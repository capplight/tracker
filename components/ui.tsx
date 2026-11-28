import Link from "next/link";
import { REASON_LABEL, type Mark } from "@/lib/types";
import { IconPay, IconTabel, IconToday } from "./icons";

export function Avatar({ name, color }: { name: string; color: number }) {
  return <span className={`av c${((color % 6) + 6) % 6}`}>{name.trim().charAt(0).toUpperCase()}</span>;
}

export function Nav({ on }: { on: "today" | "tabel" | "pay" }) {
  const items = [
    { k: "today", href: "/", label: "Сегодня", icon: <IconToday /> },
    { k: "tabel", href: "/tabel", label: "Табель", icon: <IconTabel /> },
    { k: "pay", href: "/pay", label: "Зарплата", icon: <IconPay /> },
  ] as const;
  return (
    <nav className="nav">
      <div className="nav-in">
        {items.map((i) => (
          <Link key={i.k} href={i.href} className={on === i.k ? "on" : ""} aria-current={on === i.k ? "page" : undefined}>
            {i.icon}
            {i.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Цветная плашка статуса отметки */
export function MarkChip({ mark }: { mark: Mark | undefined }) {
  if (!mark) return <span className="chip none">не отмечен</span>;
  if (mark.status === "present") return <span className="chip ok">{mark.arrived ?? "пришёл"}</span>;
  if (mark.status === "half") return <span className="chip half">полдня{mark.arrived ? ` · ${mark.arrived}` : ""}</span>;
  return <span className="chip no">{mark.reason ? REASON_LABEL[mark.reason] : "не пришёл"}</span>;
}
