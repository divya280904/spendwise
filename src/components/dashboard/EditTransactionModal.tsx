"use client";

import { useState } from "react";
import { X, Check, Loader2 } from "lucide-react";
import { useApp } from "@/lib/store";
import type { Transaction, TransactionType, TransactionIcon } from "@/types";

const CATEGORIES = {
  expense: ["Food & Dining", "Shopping", "Transport", "Bills", "Health", "Entertainment", "Other"],
  income:  ["Income", "Freelance", "Investment", "Gift", "Other"],
};

const ICON_MAP: Record<string, TransactionIcon> = {
  "Food & Dining": "food",
  Shopping: "shop",
  Transport: "car",
  Bills: "home",
  Health: "health",
  Entertainment: "other",
  Other: "other",
  Income: "work",
  Freelance: "work",
  Investment: "work",
  Gift: "shop",
};

const COLOR_MAP: Record<string, string> = {
  "Food & Dining": "#e9f3ec",
  Shopping: "#fff2e5",
  Transport: "#edf1fb",
  Bills: "#f1eafa",
  Health: "#fdeaea",
  Entertainment: "#f5f5f5",
  Other: "#f0f0f0",
  Income: "#e8f1ff",
  Freelance: "#e8f1ff",
  Investment: "#edf4ef",
  Gift: "#f1eafa",
};

type Props = {
  transaction: Transaction;
  onClose: () => void;
};

export default function EditTransactionModal({ transaction, onClose }: Props) {
  const { updateTransaction } = useApp();

  const [type, setType] = useState<TransactionType>(transaction.type);
  const [title, setTitle] = useState(transaction.title);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [category, setCategory] = useState(transaction.category || CATEGORIES[transaction.type][0]);
  const [date, setDate] = useState(transaction.date);
  const [notes, setNotes] = useState(transaction.notes || "");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleTypeChange(t: TransactionType) {
    setType(t);
    if (!CATEGORIES[t].includes(category)) {
      setCategory(CATEGORIES[t][0]);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!title.trim()) return setError("Title is required.");
    if (!amt || amt <= 0) return setError("Enter a valid amount.");
    if (!date) return setError("Date is required.");

    setError("");
    setIsSubmitting(true);

    const res = await updateTransaction(transaction.id, {
      title: title.trim(),
      category,
      categoryId: transaction.categoryId,
      amount: amt,
      type,
      date,
      icon: (ICON_MAP[category] ?? transaction.icon ?? "other") as TransactionIcon,
      color: COLOR_MAP[category] ?? transaction.color ?? "#f0f0f0",
      notes: notes.trim() || undefined,
    });

    setIsSubmitting(false);

    if (res.success) {
      onClose();
    } else {
      setError(res.error || "Failed to update transaction in database.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Edit Transaction</h2>
            <p className="text-xs text-slate-400">Update details in your cloud database</p>
          </div>
          <button onClick={onClose} disabled={isSubmitting} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {/* type toggle */}
          <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-medium">
            {(["expense", "income"] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTypeChange(t)}
                className={`flex-1 rounded-lg py-1.5 capitalize transition-colors ${
                  type === t ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* title */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</label>
            <input
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10"
              placeholder="e.g. Grocery shopping"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* amount + date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="any"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</label>
              <input
                type="date"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          {/* category */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</label>
            <select
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES[type].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* notes */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Notes <span className="text-slate-300 font-normal normal-case">(optional)</span>
            </label>
            <textarea
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10 resize-none"
              rows={2}
              placeholder="Any extra details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#315c48] py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#274a3a] disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving changes...
              </>
            ) : (
              <>
                <Check size={16} /> Update transaction
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
