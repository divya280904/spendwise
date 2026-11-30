"use client";

import { useState } from "react";
import { X, Check, Loader2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { monthKey } from "@/lib/utils";

type Props = {
  categoryId?: string;
  initialAmount?: number;
  onClose: () => void;
};

export default function SetBudgetModal({ categoryId: defaultCatId, initialAmount, onClose }: Props) {
  const { state, setCategoryBudget } = useApp();
  const expenseCategories = state.categories.filter((c) => c.type === "expense");

  const [categoryId, setCategoryId] = useState(defaultCatId || expenseCategories[0]?.id || "");
  const [amount, setAmount] = useState(initialAmount ? String(initialAmount) : "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeMonthKey = monthKey(state.monthOffset);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!categoryId) return setError("Please select a category.");
    if (!amt || amt <= 0) return setError("Please enter a valid monthly budget amount.");

    setError("");
    setIsSubmitting(true);

    const res = await setCategoryBudget(categoryId, amt, activeMonthKey);
    setIsSubmitting(false);

    if (res.success) {
      onClose();
    } else {
      setError(res.error || "Failed to set budget limit.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Set Monthly Budget</h2>
            <p className="text-xs text-slate-400">Keep spending in check for {activeMonthKey}</p>
          </div>
          <button onClick={onClose} disabled={isSubmitting} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {/* Category Selection */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</label>
            <select
              disabled={!!defaultCatId}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10 disabled:opacity-75"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase tracking-wide">Monthly Limit (₹)</label>
            <input
              type="number"
              min="1"
              step="any"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10"
              placeholder="e.g. 10000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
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
                <Loader2 size={16} className="animate-spin" /> Saving budget...
              </>
            ) : (
              <>
                <Check size={16} /> Save budget limit
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
