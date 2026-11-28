export type Status = "present" | "half" | "absent";
export type Reason = "personal" | "weather" | "asked" | "other";

export const REASONS: { key: Reason; label: string }[] = [
  { key: "personal", label: "Личные дела" },
  { key: "weather", label: "Погода" },
  { key: "asked", label: "Отпросился" },
  { key: "other", label: "Другое" },
];

export const REASON_LABEL: Record<Reason, string> = Object.fromEntries(REASONS.map((r) => [r.key, r.label])) as Record<Reason, string>;

export type Employee = {
  id: number;
  name: string;
  color: number;
  active: boolean;
  salary: number; // оклад, действующий в выбранном месяце
};

export type Mark = {
  employeeId: number;
  day: string; // YYYY-MM-DD
  status: Status;
  arrived: string | null; // HH:MM
  reason: Reason | null;
  comment: string | null;
};
