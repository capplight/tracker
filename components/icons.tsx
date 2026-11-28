import type { Reason } from "@/lib/types";

type P = { size?: number };
const base = (size = 22) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const IconToday = ({ size = 24 }: P) => <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>;
export const IconTabel = ({ size = 24 }: P) => <svg {...base(size)}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
export const IconPay = ({ size = 24 }: P) => <svg {...base(size)}><rect x="3" y="6" width="18" height="13" rx="2" /><circle cx="12" cy="12.5" r="2.5" /></svg>;
export const IconCheck = ({ size = 20 }: P) => <svg {...base(size)} strokeWidth={2.5}><path d="M5 12l5 5L20 7" /></svg>;
export const IconX = ({ size = 20 }: P) => <svg {...base(size)} strokeWidth={2.5}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const IconUsers = ({ size = 22 }: P) => <svg {...base(size)}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 20a6.5 6.5 0 0 0-3-5.5" /></svg>;
export const IconBack = ({ size = 18 }: P) => <svg {...base(size)}><path d="M15 5l-7 7 7 7" /></svg>;
export const IconNext = ({ size = 18 }: P) => <svg {...base(size)}><path d="M9 5l7 7-7 7" /></svg>;

export function ReasonIcon({ reason, size = 22 }: { reason: Reason; size?: number }) {
  switch (reason) {
    case "personal":
      return <svg {...base(size)}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>;
    case "weather":
      return <svg {...base(size)}><path d="M7 15a5 5 0 1 1 1.6-9.7A6 6 0 0 1 20 9a4 4 0 0 1-2 6H7z" /><path d="M8 19l-1 2M12 19l-1 2M16 19l-1 2" /></svg>;
    case "asked":
      return <svg {...base(size)}><path d="M8 13V5a2 2 0 0 1 4 0v6M12 11V4a2 2 0 0 1 4 0v8M16 10a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-2-4a2 2 0 0 1 3-2l1 1" /></svg>;
    default:
      return <svg {...base(size)}><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>;
  }
}
