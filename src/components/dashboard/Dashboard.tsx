"use client";

import { useState, useMemo } from "react";
import {
  LayoutDashboard, ReceiptText, ChartNoAxesCombined, WalletCards, Settings,
  Plus, Bell, ArrowUpRight, ArrowDownRight, MoreHorizontal,
  ShoppingBag, Car, House, HeartPulse, BriefcaseBusiness, Utensils,
  CalendarDays, ChevronDown, Sparkles, Search, Trash2, X, RefreshCw, Loader2,
  LogIn, LogOut, User as UserIcon
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis,
  PieChart, Pie, Cell, BarChart, Bar, YAxis, Legend,
} from "recharts";
import { formatCurrency, formatDate, monthKey, monthLabel } from "@/lib/utils";
import { appEnvironment, isConfigured } from "@/lib/supabase/client";
import { useApp } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import AddTransactionModal from "./AddTransactionModal";
import AuthModal from "./AuthModal";
import type { NavPage, Transaction } from "@/types";

// ─── Icons ────────────────────────────────────────────────────────────────────
function TransactionIcon({ kind }: { kind: string }) {
  const p = { size: 18, strokeWidth: 1.8 };
  if (kind === "food")   return <Utensils {...p} />;
  if (kind === "work")   return <BriefcaseBusiness {...p} />;
  if (kind === "car")    return <Car {...p} />;
  if (kind === "shop")   return <ShoppingBag {...p} />;
  if (kind === "health") return <HeartPulse {...p} />;
  return <House {...p} />;
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, change, positive, icon: Icon, tint }: {
  label: string; value: string; change: string; positive: boolean;
  icon: React.ElementType; tint: string;
}) {
  return (
    <div className="rounded-2xl border border-[#edf0f3] bg-white p-5 shadow-[0_2px_12px_rgba(20,35,50,.025)]">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}><Icon size={18} /></span>
      </div>
      <div className="mt-4 text-[26px] font-bold tracking-tight text-[#182230]">{value}</div>
      <div className="mt-2 flex items-center gap-1 text-xs">
        {positive
          ? <ArrowUpRight size={14} className="text-emerald-600" />
          : <ArrowDownRight size={14} className="text-rose-500" />}
        <span className={positive ? "text-emerald-600" : "text-rose-500"}>{change}</span>
        <span className="text-slate-400">vs last month</span>
      </div>
    </div>
  );
}

// ─── Transaction row ──────────────────────────────────────────────────────────
function TxRow({ t, onDelete }: { t: Transaction; onDelete: (id: string) => void }) {
  const [hover, setHover] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(t.id);
  };

  return (
    <tr
      className="border-b border-slate-50 last:border-0 group"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <td className="py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-600" style={{ background: t.color }}>
            <TransactionIcon kind={t.icon} />
          </div>
          <div>
            <span className="font-medium text-sm block">{t.title}</span>
            {t.notes && <span className="text-xs text-slate-400">{t.notes}</span>}
          </div>
        </div>
      </td>
      <td className="py-3.5 text-sm text-slate-500">{t.category}</td>
      <td className="py-3.5 text-sm text-slate-400">{formatDate(t.date)}</td>
      <td className={`py-3.5 text-right text-sm font-semibold ${t.type === "income" ? "text-emerald-600" : "text-slate-700"}`}>
        {t.type === "income" ? "+" : "−"}{formatCurrency(t.amount)}
      </td>
      <td className="py-3.5 pl-2 text-right">
        <button
          onClick={handleDelete}
          disabled={deleting}
          className={`rounded-lg p-1.5 text-slate-300 transition-opacity hover:text-rose-500 ${hover || deleting ? "opacity-100" : "opacity-0"}`}
          title="Delete from Supabase"
        >
          {deleting ? <Loader2 size={15} className="animate-spin text-rose-500" /> : <Trash2 size={15} />}
        </button>
      </td>
    </tr>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage, onOpenAuth }: { page: NavPage; setPage: (p: NavPage) => void; onOpenAuth: () => void }) {
  const { user, signOut } = useAuth();
  const links: { name: string; id: NavPage; icon: React.ElementType }[] = [
    { name: "Overview",     id: "overview",      icon: LayoutDashboard },
    { name: "Transactions", id: "transactions",  icon: ReceiptText },
    { name: "Analytics",    id: "analytics",     icon: ChartNoAxesCombined },
    { name: "Budgets",      id: "budgets",       icon: WalletCards },
  ];

  const userInitial = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.slice(0, 2).toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : "SW";

  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Guest Demo";
  const userSubtext = user?.email || "Click below to sign in";

  return (
    <aside className="hidden md:flex w-[238px] shrink-0 flex-col border-r border-[#e9edf2] bg-white px-5 py-6">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315c48] text-white">
          <WalletCards size={21} />
        </div>
        <div>
          <div className="text-[18px] font-bold tracking-tight">SpendWise</div>
          <div className="text-xs text-slate-400">Personal finance</div>
        </div>
      </div>

      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">Workspace</p>
      <nav className="space-y-1">
        {links.map(({ name, id, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setPage(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-left transition-colors ${
              page === id ? "bg-[#edf4ef] font-semibold text-[#315c48]" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Icon size={18} />{name}
          </button>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="rounded-2xl bg-[#f6f8f7] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Sparkles size={16} className="text-[#678d73]" />Cloud Database
          </div>
          <p className="text-xs leading-5 text-slate-500">
            {user ? "Signed in with Supabase Auth." : "Sign in to keep private financial records."}
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-[#e0e8e2]">
            <div className={`h-1.5 rounded-full ${user ? "w-full bg-[#315c48]" : "w-1/2 bg-[#71947b]"}`} />
          </div>
        </div>

        {/* User Card & Auth Actions */}
        <div className="mt-5 border-t border-slate-100 pt-4 px-1">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9edf2] text-xs font-semibold text-slate-700">
              {userInitial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-slate-800">{displayName}</div>
              <div className="truncate text-[11px] text-slate-400">{userSubtext}</div>
            </div>
            {user ? (
              <button
                onClick={() => signOut()}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="rounded-lg p-1.5 text-[#315c48] hover:bg-[#edf4ef] transition-colors"
                title="Sign in"
              >
                <LogIn size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}

// ─── Overview page ────────────────────────────────────────────────────────────
function OverviewPage({ onAdd, onOpenAuth }: { onAdd: () => void; onOpenAuth: () => void }) {
  const { user } = useAuth();
  const { state, dispatch, deleteTransaction, refreshData, txForMonth, income, expenses, balance, savingsRate } = useApp();
  const { monthOffset, isLoading } = state;

  const categories = useMemo(() => {
    const map: Record<string, number> = {};
    txForMonth.filter(t => t.type === "expense").forEach(t => {
      map[t.category] = (map[t.category] ?? 0) + t.amount;
    });
    const COLORS = ["#7c9c84","#e6b77c","#8ea7d5","#c5a3d6","#d4d8df","#f4a7a7","#a7c8f4"];
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount], i) => ({ name, amount, color: COLORS[i % COLORS.length] }));
  }, [txForMonth]);

  // Build 6-month chart data
  const chartData = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => {
      const mk = monthKey(-(5 - i));
      const txs = state.transactions.filter(t => t.date && t.date.startsWith(mk));
      return {
        month: new Date(mk + "-01").toLocaleDateString("en-IN", { month: "short" }),
        income:   txs.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expenses: txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0),
      };
    });
  }, [state.transactions]);

  const prevIncome   = useMemo(() => state.transactions.filter(t => t.date && t.date.startsWith(monthKey(-1)) && t.type === "income").reduce((s, t) => s + t.amount, 0), [state.transactions]);
  const prevExpenses = useMemo(() => state.transactions.filter(t => t.date && t.date.startsWith(monthKey(-1)) && t.type === "expense").reduce((s, t) => s + t.amount, 0), [state.transactions]);

  function pct(now: number, prev: number) {
    if (!prev) return "—";
    return Math.abs(Math.round(((now - prev) / prev) * 100)) + "%";
  }

  const recentTx = txForMonth.slice(0, 5);

  return (
    <>
      {/* header */}
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">
            {user ? `Hello, ${user.user_metadata?.full_name || user.email?.split("@")[0]} 👋` : "Welcome 👋"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Your financial overview</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              AUTHENTICATED
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <LogIn size={15} /> Sign in / Register
            </button>
          )}

          <button
            onClick={() => refreshData()}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:bg-slate-50 transition-colors"
            title="Refresh from Supabase"
          >
            <RefreshCw size={17} className={isLoading ? "animate-spin text-[#315c48]" : ""} />
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 rounded-xl bg-[#315c48] px-3.5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#274a3a] transition-colors"
          >
            <Plus size={17} /> <span>Add transaction</span>
          </button>
        </div>
      </header>

      {/* month toggle */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Overview</h2>
          <p className="mt-1 text-sm text-slate-400">{monthLabel(monthKey(monthOffset))}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch({ type: "SET_MONTH_OFFSET", offset: monthOffset - 1 })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
          >← Prev</button>
          <button
            onClick={() => dispatch({ type: "SET_MONTH_OFFSET", offset: 0 })}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-slate-600 transition-colors ${monthOffset === 0 ? "border-[#315c48] bg-[#edf4ef] text-[#315c48]" : "border-slate-200 bg-white hover:bg-slate-50"}`}
          >
            <CalendarDays size={15} />{monthOffset === 0 ? "This month" : "Current"}<ChevronDown size={15} />
          </button>
          {monthOffset < 0 && (
            <button
              onClick={() => dispatch({ type: "SET_MONTH_OFFSET", offset: monthOffset + 1 })}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
            >Next →</button>
          )}
        </div>
      </div>

      {/* stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Net balance"   value={formatCurrency(balance)}         change={pct(balance, prevIncome - prevExpenses)} positive={balance >= prevIncome - prevExpenses} icon={WalletCards}         tint="bg-[#edf4ef] text-[#477158]" />
        <StatCard label="Income"        value={formatCurrency(income)}           change={pct(income, prevIncome)}                 positive={income >= prevIncome}                 icon={ArrowUpRight}        tint="bg-[#eaf2ff] text-[#547db8]" />
        <StatCard label="Expenses"      value={formatCurrency(expenses)}         change={pct(expenses, prevExpenses)}             positive={expenses <= prevExpenses}              icon={ArrowDownRight}      tint="bg-[#fff1e8] text-[#c27a45]" />
        <StatCard label="Savings rate"  value={`${savingsRate}%`}               change="—"                                       positive={savingsRate >= 20}                     icon={ChartNoAxesCombined} tint="bg-[#f2ecfb] text-[#8c70b6]" />
      </section>

      {/* charts */}
      <section className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <div className="rounded-2xl border border-[#edf0f3] bg-white p-5">
          <div className="flex items-start justify-between">
            <div><h3 className="font-semibold">Income &amp; expenses</h3><p className="mt-1 text-xs text-slate-400">6-month cash flow</p></div>
            <MoreHorizontal size={19} className="text-slate-400" />
          </div>
          <div className="mt-5 flex gap-5 text-xs">
            <div className="flex items-center gap-2 text-slate-500"><span className="h-2 w-2 rounded-full bg-[#71947b]" />Income</div>
            <div className="flex items-center gap-2 text-slate-500"><span className="h-2 w-2 rounded-full bg-[#e7b27b]" />Expenses</div>
          </div>
          <div className="mt-3 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: -18, right: 8, top: 10 }}>
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#71947b" stopOpacity={.18} />
                    <stop offset="100%" stopColor="#71947b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e7b27b" stopOpacity={.18} />
                    <stop offset="100%" stopColor="#e7b27b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef1f4" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#9aa4b2", fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Area type="monotone" dataKey="income"   stroke="#71947b" strokeWidth={2.5} fill="url(#incomeFill)" />
                <Area type="monotone" dataKey="expenses" stroke="#e7b27b" strokeWidth={2.5} fill="url(#expenseFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#edf0f3] bg-white p-5">
          <h3 className="font-semibold">Spending by category</h3>
          <p className="mt-1 text-xs text-slate-400">Where your money goes</p>
          {categories.length === 0 ? (
            <div className="flex h-[190px] items-center justify-center text-sm text-slate-400">No expenses this month</div>
          ) : (
            <>
              <div className="relative mx-auto mt-3 h-[190px] w-full max-w-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categories} dataKey="amount" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3} stroke="none">
                      {categories.map((c, i) => <Cell key={i} fill={c.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-slate-400">Total spent</span>
                  <span className="mt-1 text-lg font-bold">{formatCurrency(expenses)}</span>
                </div>
              </div>
              <div className="space-y-3">
                {categories.slice(0, 4).map(c => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-slate-500">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />{c.name}
                    </div>
                    <span className="font-medium text-slate-700">{formatCurrency(c.amount)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* recent transactions */}
      <section className="mt-5 rounded-2xl border border-[#edf0f3] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div><h3 className="font-semibold">Recent transactions</h3><p className="mt-1 text-xs text-slate-400">Synced directly with Supabase</p></div>
        </div>
        {isLoading ? (
          <div className="flex py-10 items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="animate-spin text-[#315c48]" size={18} /> Loading from Supabase...
          </div>
        ) : recentTx.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-slate-400">No transactions recorded for this month yet.</p>
            <button
              onClick={onAdd}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#315c48] bg-[#edf4ef] px-3 py-1.5 rounded-lg hover:bg-[#e0ede3]"
            >
              <Plus size={14} /> Add your first transaction
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400">
                  <th className="pb-3 font-medium">Transaction</th>
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 text-right font-medium">Amount</th>
                  <th className="pb-3 w-8" />
                </tr>
              </thead>
              <tbody>
                {recentTx.map(t => <TxRow key={t.id} t={t} onDelete={deleteTransaction} />)}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="mt-6 flex flex-col gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row sm:justify-between">
        <span>SpendWise · Connected to Supabase</span>
        <span>{user ? `Signed in as ${user.email}` : "Guest / Starter Mode"}</span>
      </footer>
    </>
  );
}

// ─── Transactions page ────────────────────────────────────────────────────────
function TransactionsPage({ onAdd }: { onAdd: () => void }) {
  const { state, deleteTransaction, refreshData } = useApp();
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() =>
    state.transactions
      .filter(t => filter === "all" || t.type === filter)
      .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions, filter, search]
  );

  return (
    <>
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
          <p className="mt-1 text-sm text-slate-400">All movements recorded in Supabase</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refreshData()}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw size={17} className={state.isLoading ? "animate-spin text-[#315c48]" : ""} />
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 rounded-xl bg-[#315c48] px-3.5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#274a3a] transition-colors"
          >
            <Plus size={17} /> Add
          </button>
        </div>
      </header>

      {/* filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#315c48] focus:ring-2 focus:ring-[#315c48]/10"
            placeholder="Search transactions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-white text-sm overflow-hidden">
          {(["all", "income", "expense"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 capitalize transition-colors ${filter === f ? "bg-[#315c48] text-white" : "text-slate-500 hover:bg-slate-50"}`}
            >{f}</button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#edf0f3] bg-white p-5">
        {state.isLoading ? (
          <div className="flex py-10 items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="animate-spin text-[#315c48]" size={18} /> Fetching records...
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No transactions found in Supabase.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400">
                  <th className="pb-3 font-medium">Transaction</th>
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 text-right font-medium">Amount</th>
                  <th className="pb-3 w-8" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => <TxRow key={t.id} t={t} onDelete={deleteTransaction} />)}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// ─── Analytics page ───────────────────────────────────────────────────────────
function AnalyticsPage() {
  const { state } = useApp();

  const monthlyData = useMemo(() =>
    Array.from({ length: 6 }).map((_, i) => {
      const mk = monthKey(-(5 - i));
      const txs = state.transactions.filter(t => t.date && t.date.startsWith(mk));
      const income   = txs.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
      const expenses = txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
      return {
        month: new Date(mk + "-01").toLocaleDateString("en-IN", { month: "short" }),
        income, expenses, savings: Math.max(0, income - expenses),
      };
    }),
    [state.transactions]
  );

  const catData = useMemo(() => {
    const map: Record<string, number> = {};
    state.transactions.filter(t => t.type === "expense").forEach(t => {
      map[t.category] = (map[t.category] ?? 0) + t.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [state.transactions]);

  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-slate-400">Derived from live Supabase entries</p>
      </header>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#edf0f3] bg-white p-5">
          <h3 className="font-semibold">Monthly breakdown</h3>
          <p className="mt-1 text-xs text-slate-400 mb-4">Income, expenses &amp; savings</p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ left: -18, right: 8 }}>
                <CartesianGrid stroke="#eef1f4" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#9aa4b2", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#9aa4b2", fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="income"   name="Income"   fill="#71947b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#e7b27b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="savings"  name="Savings"  fill="#8ea7d5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#edf0f3] bg-white p-5">
          <h3 className="font-semibold">Top spending categories</h3>
          <p className="mt-1 text-xs text-slate-400 mb-4">All time</p>
          {catData.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">No expense data in database yet.</p>
          ) : (
            <div className="space-y-3">
              {catData.map(c => {
                const max = catData[0].value;
                return (
                  <div key={c.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 font-medium">{c.name}</span>
                      <span className="text-slate-500">{formatCurrency(c.value)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-[#71947b] transition-all" style={{ width: `${(c.value / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Budgets placeholder ──────────────────────────────────────────────────────
function BudgetsPage() {
  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Budgets</h1>
        <p className="mt-1 text-sm text-slate-400">Set monthly limits for your categories</p>
      </header>
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
        <WalletCards size={40} className="mx-auto text-slate-300 mb-4" />
        <h3 className="font-semibold text-slate-600 mb-1">Budget management coming soon</h3>
        <p className="text-sm text-slate-400 max-w-sm mx-auto">
          You will be able to set monthly spending limits per category and track progress against them here.
        </p>
      </div>
    </>
  );
}

// ─── Root Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const { state, dispatch } = useApp();
  const { page } = state;
  const [showAdd, setShowAdd] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  function setPage(p: NavPage) { dispatch({ type: "SET_PAGE", page: p }); }

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#182230] md:flex">
      <Sidebar page={page} setPage={setPage} onOpenAuth={() => setShowAuth(true)} />

      <main className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10">
        {page === "overview"      && <OverviewPage onAdd={() => setShowAdd(true)} onOpenAuth={() => setShowAuth(true)} />}
        {page === "transactions"  && <TransactionsPage onAdd={() => setShowAdd(true)} />}
        {page === "analytics"     && <AnalyticsPage />}
        {page === "budgets"       && <BudgetsPage />}
      </main>

      {showAdd && <AddTransactionModal onClose={() => setShowAdd(false)} />}
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
    </div>
  );
}
