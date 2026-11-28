export function formatCurrency(value: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00");
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (isoDate === today.toISOString().slice(0, 10)) return "Today";
  if (isoDate === yesterday.toISOString().slice(0, 10)) return "Yesterday";

  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function monthLabel(isoDate: string) {
  const d = new Date(isoDate + "-01");
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

/** Returns "YYYY-MM" for the given offset from current month (0 = this month, -1 = last month) */
export function monthKey(offset = 0) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return d.toISOString().slice(0, 7);
}
