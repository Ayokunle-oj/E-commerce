export interface SpecialDate { id: string; label: string; month: number; day: number }
const key = (userId: string) => `quikit-special-dates:${userId}`;

export function getDates(userId: string): SpecialDate[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key(userId)) ?? "[]");
    return Array.isArray(v) ? (v as SpecialDate[]) : [];
  } catch { return []; }
}

export function saveDates(userId: string, dates: SpecialDate[]): boolean {
  try {
    if (dates.length) localStorage.setItem(key(userId), JSON.stringify(dates));
    else localStorage.removeItem(key(userId));
    return true;
  } catch { return false; }
}

/** 29 Feb is allowed because no year is stored. */
export function isValidDay(month: number, day: number) {
  return month >= 1 && month <= 12 && day >= 1 && day <= new Date(2024, month, 0).getDate();
}

/** Labels falling today; 29 Feb is wished on 28 Feb in other years. */
export function todaysDates(userId: string, now = new Date()): string[] {
  const m = now.getMonth() + 1, d = now.getDate();
  const noLeap = new Date(now.getFullYear(), 2, 0).getDate() === 28;
  return getDates(userId)
    .filter((x) => x.month === m && (x.day === d || (noLeap && m === 2 && d === 28 && x.day === 29)))
    .map((x) => x.label);
}
