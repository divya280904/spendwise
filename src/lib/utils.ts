import type { Transaction } from "@/types";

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

/** Export an array of transactions to CSV and trigger file download */
export function exportTransactionsToCSV(transactions: Transaction[], filename = "spendwise-transactions.csv") {
  if (!transactions.length) return false;

  const headers = ["Title", "Category", "Type", "Amount", "Date", "Notes"];
  const rows = transactions.map((t) => [
    `"${(t.title || "").replace(/"/g, '""')}"`,
    `"${(t.category || "").replace(/"/g, '""')}"`,
    t.type,
    t.amount,
    t.date,
    `"${(t.notes || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
