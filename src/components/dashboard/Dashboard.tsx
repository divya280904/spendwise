 "use client";

import { useState } from "react";
import {
  LayoutDashboard, ReceiptText, ChartNoAxesCombined, WalletCards, Settings,
  Plus, Search, Bell, ArrowUpRight, ArrowDownRight, MoreHorizontal,
  Coffee, ShoppingBag, Car, House, HeartPulse, BriefcaseBusiness, Utensils,
  CalendarDays, ChevronDown, Sparkles
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis,
  PieChart, Pie, Cell
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import { appEnvironment, isConfigured } from "@/lib/supabase/client";
import type { Transaction } from "@/types";

const chartData = [
  { month: "Jan", income: 46000, expenses: 28000 },
  { month: "Feb", income: 48000, expenses: 31000 },
  { month: "Mar", income: 45000, expenses: 26500 },
  { month: "Apr", income: 52000, expenses: 34000 },
  { month: "May", income: 50000, expenses: 29000 },
  { month: "Jun", income: 55000, expenses: 32000 },
  { month: "Jul", income: 52000, expenses: 36500 },
];

const categories = [
  { name: "Food & Dining", amount: 8200, color: "#7c9c84" },
  { name: "Shopping", amount: 5400, color: "#e6b77c" },
  { name: "Transport", amount: 3600, color: "#8ea7d5" },
  { name: "Bills", amount: 2800, color: "#c5a3d6" },
  { name: "Other", amount: 2100, color: "#d4d8df" },
];

const transactions: Transaction[] = [
  { id: "1", title: "Grocery shopping", category: "Food & Dining", amount: 1850, type: "expense", date: "Today, 10:42 AM", icon: "food", color: "#e9f3ec" },
  { id: "2", title: "Monthly salary", category: "Income", amount: 55000, type: "income", date: "Today, 9:00 AM", icon: "work", color: "#e8f1ff" },
  { id: "3", title: "Uber ride", category: "Transport", amount: 340, type: "expense", date: "Yesterday", icon: "car", color: "#edf1fb" },
  { id: "4", title: "Amazon purchase", category: "Shopping", amount: 2199, type: "expense", date: "Yesterday", icon: "shop", color: "#fff2e5" },
  { id: "5", title: "Electricity bill", category: "Bills", amount: 1680, type: "expense", date: "Nov 21", icon: "home", color: "#f1eafa" },
];

function TransactionIcon({ kind }: { kind: string }) {
  const iconProps = { size: 18, strokeWidth: 1.8 };
  if (kind === "food") return <Utensils {...iconProps}/>;
  if (kind === "work") return <BriefcaseBusiness {...iconProps}/>;
  if (kind === "car") return <Car {...iconProps}/>;
  if (kind === "shop") return <ShoppingBag {...iconProps}/>;
  return <House {...iconProps}/>;
}

function Sidebar() {
  const links = [
    { name: "Overview", icon: LayoutDashboard, active: true },
    { name: "Transactions", icon: ReceiptText },
    { name: "Analytics", icon: ChartNoAxesCombined },
    { name: "Budgets", icon: WalletCards },
  ];
  return <aside className="hidden md:flex w-[238px] shrink-0 flex-col border-r border-[#e9edf2] bg-white px-5 py-6">
    <div className="mb-10 flex items-center gap-3 px-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315c48] text-white"><WalletCards size={21}/></div>
      <div><div className="text-[18px] font-bold tracking-tight">SpendWise</div><div className="text-xs text-slate-400">Personal finance</div></div>
    </div>
    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">Workspace</p>
    <nav className="space-y-1">
      {links.map(({name, icon: Icon, active}) => <div key={name} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active ? "bg-[#edf4ef] font-semibold text-[#315c48]" : "text-slate-500 hover:bg-slate-50"}`}><Icon size={18}/>{name}</div>)}
    </nav>
    <div className="mt-auto">
      <div className="rounded-2xl bg-[#f6f8f7] p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><Sparkles size={16} className="text-[#678d73]"/>Smart spending</div>
        <p className="text-xs leading-5 text-slate-500">You are doing great! Your spending is 12% lower than last month.</p>
        <div className="mt-3 h-1.5 rounded-full bg-[#e0e8e2]"><div className="h-1.5 w-[72%] rounded-full bg-[#71947b]"/></div>
      </div>
      <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4 px-1">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9edf2] text-sm font-semibold text-slate-600">DG</div>
        <div className="min-w-0"><div className="text-sm font-semibold text-slate-700">Your account</div><div className="text-xs text-slate-400">Personal workspace</div></div>
        <Settings className="ml-auto text-slate-400" size={17}/>
      </div>
    </div>
  </aside>;
}

function StatCard({ label, value, change, positive, icon: Icon, tint }: {
  label: string; value: string; change: string; positive: boolean; icon: React.ElementType; tint: string;
}) {
  return <div className="rounded-2xl border border-[#edf0f3] bg-white p-5 shadow-[0_2px_12px_rgba(20,35,50,.025)]">
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-500">{label}</span>
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}><Icon size={18}/></span>
    </div>
    <div className="mt-4 text-[26px] font-bold tracking-tight text-[#182230]">{value}</div>
    <div className="mt-2 flex items-center gap-1 text-xs">
      {positive ? <ArrowUpRight size={14} className="text-emerald-600"/> : <ArrowDownRight size={14} className="text-rose-500"/>}
      <span className={positive ? "text-emerald-600" : "text-rose-500"}>{change}</span>
      <span className="text-slate-400">vs last month</span>
    </div>
  </div>;
}

export default function Dashboard() {
  const [month, setMonth] = useState("This month");
  const env = appEnvironment.toLowerCase();
  const isProd = env === "production";
  return <div className="min-h-screen bg-[#f7f8fa] text-[#182230] md:flex">
    <Sidebar/>
    <main className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10">
      <header className="mb-8 flex items-center justify-between">
        <div><p className="text-sm text-slate-400">Good morning 👋</p><h1 className="mt-1 text-2xl font-bold tracking-tight">Your financial overview</h1></div>
        <div className="flex items-center gap-3">
          <div className={`hidden sm:flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${isProd ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-blue-200 bg-blue-50 text-blue-700"}`}>
            <span className={`h-2 w-2 rounded-full ${isProd ? "bg-emerald-500" : "bg-blue-500"}`}/>
            {env.toUpperCase()} {isConfigured ? "DATABASE" : "DEMO"}
          </div>
          <button className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500"><Bell size={18}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-400"/></button>
          <button className="flex items-center gap-2 rounded-xl bg-[#315c48] px-3.5 py-2.5 text-sm font-medium text-white shadow-sm"><Plus size={17}/> <span className="hidden sm:inline">Add transaction</span></button>
        </div>
      </header>

      <div className="mb-5 flex items-center justify-between">
        <div><h2 className="font-semibold">Overview</h2><p className="mt-1 text-sm text-slate-400">Here is how your money is looking.</p></div>
        <button onClick={() => setMonth(month === "This month" ? "Last month" : "This month")} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"><CalendarDays size={15}/>{month}<ChevronDown size={15}/></button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total balance" value="₹42,580" change="8.2%" positive icon={WalletCards} tint="bg-[#edf4ef] text-[#477158]"/>
        <StatCard label="Income" value="₹55,000" change="5.4%" positive icon={ArrowUpRight} tint="bg-[#eaf2ff] text-[#547db8]"/>
        <StatCard label="Expenses" value="₹32,420" change="3.1%" positive icon={ArrowDownRight} tint="bg-[#fff1e8] text-[#c27a45]"/>
        <StatCard label="Savings rate" value="41.1%" change="2.8%" positive icon={ChartNoAxesCombined} tint="bg-[#f2ecfb] text-[#8c70b6]"/>
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <div className="rounded-2xl border border-[#edf0f3] bg-white p-5">
          <div className="flex items-start justify-between"><div><h3 className="font-semibold">Income & expenses</h3><p className="mt-1 text-xs text-slate-400">Your cash flow over time</p></div><button className="rounded-lg p-1.5 text-slate-400"><MoreHorizontal size={19}/></button></div>
          <div className="mt-5 flex gap-5 text-xs"><div className="flex items-center gap-2 text-slate-500"><span className="h-2 w-2 rounded-full bg-[#71947b]"/>Income</div><div className="flex items-center gap-2 text-slate-500"><span className="h-2 w-2 rounded-full bg-[#e7b27b]"/>Expenses</div></div>
          <div className="mt-3 h-[250px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{left: -18, right: 8, top: 10}}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#71947b" stopOpacity={.18}/><stop offset="100%" stopColor="#71947b" stopOpacity={0}/></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e7b27b" stopOpacity={.18}/><stop offset="100%" stopColor="#e7b27b" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#eef1f4" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:"#9aa4b2",fontSize:12}}/><Tooltip formatter={(v)=>formatCurrency(Number(v))}/><Area type="monotone" dataKey="income" stroke="#71947b" strokeWidth={2.5} fill="url(#incomeFill)"/><Area type="monotone" dataKey="expenses" stroke="#e7b27b" strokeWidth={2.5} fill="url(#expenseFill)"/></AreaChart></ResponsiveContainer></div>
        </div>
        <div className="rounded-2xl border border-[#edf0f3] bg-white p-5">
          <h3 className="font-semibold">Spending by category</h3><p className="mt-1 text-xs text-slate-400">Where your money goes</p>
          <div className="relative mx-auto mt-3 h-[190px] w-full max-w-[230px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categories} dataKey="amount" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3} stroke="none">{categories.map((c,i)=><Cell key={i} fill={c.color}/>)}</Pie><Tooltip formatter={(v)=>formatCurrency(Number(v))}/></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-xs text-slate-400">Total spent</span><span className="mt-1 text-lg font-bold">₹22,100</span></div></div>
          <div className="space-y-3">{categories.slice(0,4).map(c=><div key={c.name} className="flex items-center justify-between text-xs"><div className="flex items-center gap-2 text-slate-500"><span className="h-2.5 w-2.5 rounded-full" style={{background:c.color}}/>{c.name}</div><span className="font-medium text-slate-700">{formatCurrency(c.amount)}</span></div>)}</div>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-[#edf0f3] bg-white p-5">
        <div className="mb-4 flex items-center justify-between"><div><h3 className="font-semibold">Recent transactions</h3><p className="mt-1 text-xs text-slate-400">Your latest money movements</p></div><button className="text-sm font-medium text-[#477158]">View all</button></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[540px] text-left"><thead><tr className="border-b border-slate-100 text-xs text-slate-400"><th className="pb-3 font-medium">Transaction</th><th className="pb-3 font-medium">Category</th><th className="pb-3 font-medium">Date</th><th className="pb-3 text-right font-medium">Amount</th></tr></thead><tbody>{transactions.map(t=><tr key={t.id} className="border-b border-slate-50 last:border-0"><td className="py-3.5"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600" style={{background:t.color}}><TransactionIcon kind={t.icon}/></div><span className="font-medium text-sm">{t.title}</span></div></td><td className="py-3.5 text-sm text-slate-500">{t.category}</td><td className="py-3.5 text-sm text-slate-400">{t.date}</td><td className={`py-3.5 text-right text-sm font-semibold ${t.type==="income"?"text-emerald-600":"text-slate-700"}`}>{t.type==="income"?"+":"−"}{formatCurrency(t.amount)}</td></tr>)}</tbody></table></div>
      </section>
      <footer className="mt-6 flex flex-col gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row sm:justify-between"><span>SpendWise · Personal finance, made simple</span><span>Environment: {appEnvironment} {isConfigured ? "· Supabase connected" : "· Demo mode"}</span></footer>
    </main>
  </div>;
}
