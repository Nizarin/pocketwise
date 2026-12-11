 "use client";

import { useEffect, useMemo, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  ArrowDownLeft, ArrowUpRight, Wallet, PiggyBank, Plus, Search, Bell,
  LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined, Target, Settings,
  MoreHorizontal, Download, CalendarDays, ChevronDown, X, Pencil, Trash2,
  Utensils, Car, ShoppingBag, House, HeartPulse, GraduationCap, BriefcaseBusiness,
  CircleDollarSign, Coffee, Plane, Gift, Zap, SlidersHorizontal, Check,
  TrendingUp, Menu
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
  PieChart, Pie, Cell
} from "recharts";

type TxType = "income" | "expense";
type Transaction = {
  id: string; title: string; category: string; type: TxType;
  amount: number; date: string; note: string;
};
type Tab = "Overview" | "Transactions" | "Budgets" | "Reports" | "Settings";

const categories = [
  "Food & Dining", "Transport", "Shopping", "Bills & Utilities", "Health",
  "Education", "Entertainment", "Salary", "Freelance", "Travel", "Other"
];
const categoryIcons: Record<string, typeof Utensils> = {
  "Food & Dining": Utensils, Transport: Car, Shopping: ShoppingBag,
  "Bills & Utilities": Zap, Health: HeartPulse, Education: GraduationCap,
  Entertainment: Coffee, Salary: BriefcaseBusiness, Freelance: CircleDollarSign,
  Travel: Plane, Other: Gift
};
const palette = ["#7567e8", "#32b8a4", "#f4a261", "#e76f91", "#6b9df8", "#b18ae5", "#e5bd58"];

const initialTransactions: Transaction[] = [
  { id: "t1", title: "Monthly salary", category: "Salary", type: "income", amount: 8500, date: "2026-12-01", note: "December salary" },
  { id: "t2", title: "Apartment rent", category: "Bills & Utilities", type: "expense", amount: 2400, date: "2026-12-02", note: "" },
  { id: "t3", title: "Grocery shopping", category: "Food & Dining", type: "expense", amount: 385.5, date: "2026-12-03", note: "Weekly groceries" },
  { id: "t4", title: "Fuel", category: "Transport", type: "expense", amount: 160, date: "2026-12-03", note: "" },
  { id: "t5", title: "Freelance website", category: "Freelance", type: "income", amount: 1200, date: "2026-12-04", note: "Website project" },
  { id: "t6", title: "Coffee with friends", category: "Food & Dining", type: "expense", amount: 48, date: "2026-12-04", note: "" },
  { id: "t7", title: "Online shopping", category: "Shopping", type: "expense", amount: 275, date: "2026-12-05", note: "" },
  { id: "t8", title: "Internet bill", category: "Bills & Utilities", type: "expense", amount: 349, date: "2026-12-05", note: "" },
  { id: "t9", title: "Gym membership", category: "Health", type: "expense", amount: 199, date: "2026-12-06", note: "" },
  { id: "t10", title: "Dinner", category: "Food & Dining", type: "expense", amount: 95, date: "2026-12-06", note: "" },
];

const money = (value: number) => new Intl.NumberFormat("en-AE", {
  style: "currency", currency: "AED", maximumFractionDigits: 2
}).format(value);

const today = () => new Date().toISOString().slice(0, 10);

function monthLabel(date: Date) {
  return date.toLocaleDateString("en", { month: "short" });
}

export default function Home() {
  const { data: session, status } = useSession();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState(3000);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<Tab>("Overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [period, setPeriod] = useState("This month");
  const [mobileNav, setMobileNav] = useState(false);
  const [form, setForm] = useState({
    title: "", type: "expense" as TxType, amount: "", category: "Food & Dining",
    date: today(), note: ""
  });

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    Promise.all([
      fetch("/api/transactions").then(r => { if (!r.ok) throw new Error(); return r.json(); }),
      fetch("/api/budget").then(r => { if (!r.ok) throw new Error(); return r.json(); })
    ]).then(([items, saved]) => { if (active) { setTransactions(items); setBudget(saved.monthlyLimit ?? 3000); setHydrated(true); } })
      .catch(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, [status]);

  const now = new Date();
  const monthTransactions = useMemo(() => transactions.filter(t => {
    const d = new Date(`${t.date}T12:00:00`);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }), [transactions, now.getMonth(), now.getFullYear()]);

  const income = monthTransactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = monthTransactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = transactions.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);
  const savings = income - expenses;
  const budgetPercent = budget > 0 ? Math.min((expenses / budget) * 100, 100) : 0;

  const visibleTransactions = useMemo(() => {
    let list = [...transactions];
    if (period === "This month") list = list.filter(t => {
      const d = new Date(`${t.date}T12:00:00`);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    if (period === "Last month") {
      const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      list = list.filter(t => {
        const x = new Date(`${t.date}T12:00:00`);
        return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear();
      });
    }
    if (filterType !== "All") list = list.filter(t => t.type === filterType.toLowerCase());
    if (filterCategory !== "All") list = list.filter(t => t.category === filterCategory);
    if (search.trim()) list = list.filter(t => `${t.title} ${t.category} ${t.note}`.toLowerCase().includes(search.toLowerCase()));
    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, period, filterType, filterCategory, search, now.getMonth(), now.getFullYear()]);

  const chartData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const items = transactions.filter(t => {
        const x = new Date(`${t.date}T12:00:00`);
        return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear();
      });
      return {
        month: monthLabel(d),
        income: items.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expenses: items.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0)
      };
    });
  }, [transactions, now.getMonth(), now.getFullYear()]);

  const categoryData = useMemo(() => {
    const totals = new Map<string, number>();
    monthTransactions.filter(t => t.type === "expense").forEach(t => totals.set(t.category, (totals.get(t.category) || 0) + t.amount));
    return [...totals.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [monthTransactions]);

  function openAdd() {
    setEditing(null);
    setForm({ title: "", type: "expense", amount: "", category: "Food & Dining", date: today(), note: "" });
    setModalOpen(true);
  }

  function openEdit(t: Transaction) {
    setEditing(t);
    setForm({ title: t.title, type: t.type, amount: String(t.amount), category: t.category, date: t.date, note: t.note });
    setModalOpen(true);
  }

  async function saveTransaction(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) return;
    const payload = { title: form.title.trim(), type: form.type, amount, category: form.category, date: form.date, note: form.note.trim() };
    const response = await fetch(editing ? `/api/transactions/${editing.id}` : "/api/transactions", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!response.ok) { alert("Could not save transaction."); return; }
    const item = await response.json() as Transaction;
    setTransactions(prev => editing ? prev.map(t => t.id === editing.id ? item : t) : [item, ...prev]);
    setModalOpen(false);
  }

  async function deleteTransaction(id: string) {
    if (!window.confirm("Delete this transaction?")) return;
    const r = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (r.ok) setTransactions(prev => prev.filter(t => t.id !== id)); else alert("Could not delete transaction.");
  }

  function exportCSV() {
    const rows = [["Date", "Title", "Type", "Category", "Amount (AED)", "Note"], ...visibleTransactions.map(t => [t.date, t.title, t.type, t.category, String(t.amount), t.note])];
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = "pocketwise-transactions.csv"; a.click(); URL.revokeObjectURL(url);
  }

  function resetDemo() { alert("Demo reset is not available in the cloud version."); }

  const navItems: { name: Tab; icon: typeof LayoutDashboard }[] = [
    { name: "Overview", icon: LayoutDashboard }, { name: "Transactions", icon: ArrowLeftRight },
    { name: "Budgets", icon: Target }, { name: "Reports", icon: ChartNoAxesCombined },
    { name: "Settings", icon: Settings }
  ];

  if (status === "unauthenticated") { if (typeof window !== "undefined") window.location.href = "/login"; return null; }
  if (status === "loading" || !hydrated) return <div className="loading-screen"><div className="loading-mark">P</div><span>Loading PocketWise...</span></div>;

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark">P</div><span>Pocket<span>Wise</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.name} className={`nav-item ${tab === item.name ? "active" : ""}`} onClick={() => { setTab(item.name); setMobileNav(false); }}>
              <Icon size={18} strokeWidth={1.9} /><span>{item.name}</span>{item.name === "Transactions" && <span className="nav-count">{transactions.length}</span>}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><PiggyBank size={20}/></div><strong>Small steps add up.</strong><p>Keep an eye on your spending and make your goals happen.</p><button onClick={() => setTab("Budgets")}>View budget <ArrowUpRight size={14}/></button></div>
          <div className="profile"><div className="avatar">AN</div><div className="profile-copy"><strong>{session?.user?.name || "My Account"}</strong><span>{session?.user?.email || "Personal workspace"}</span></div><button className="signout-mini" onClick={() => signOut({ callbackUrl: "/login" })}>Sign out</button></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle menu"><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{tab}</strong></div>
          <div className="top-actions"><div className="date-pill"><CalendarDays size={15}/>{now.toLocaleDateString("en", { month: "long", year: "numeric" })}</div><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">AN</div></div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div><div className="eyebrow">YOUR MONEY, MADE CLEAR</div><h1>{tab === "Overview" ? "Good afternoon 👋" : tab}</h1><p>{tab === "Overview" ? "Here's what's happening with your finances." : tab === "Transactions" ? "Keep track of every dirham coming in and going out." : tab === "Budgets" ? "Plan your spending and stay on track." : tab === "Reports" ? "Understand your spending patterns over time." : "Manage your personal finance preferences."}</p></div>
            <button className="primary-button" onClick={openAdd}><Plus size={17}/> Add transaction</button>
          </div>

          {tab === "Overview" && <>
            <div className="stats-grid">
              <StatCard label="Total balance" value={money(balance)} change="Across all transactions" icon={<Wallet size={19}/>} tone="purple" />
              <StatCard label="Monthly income" value={money(income)} change="Money received this month" icon={<ArrowDownLeft size={19}/>} tone="green" />
              <StatCard label="Monthly expenses" value={money(expenses)} change="Money spent this month" icon={<ArrowUpRight size={19}/>} tone="orange" />
              <StatCard label="Net savings" value={money(savings)} change="Income minus expenses" icon={<PiggyBank size={19}/>} tone="blue" />
            </div>
            <div className="content-grid">
              <section className="panel chart-panel">
                <div className="panel-heading"><div><h2>Cash flow</h2><p>Your income and expenses over the last 6 months</p></div><span className="soft-tag"><span className="dot purple-dot"/> Income <span className="dot teal-dot"/> Expenses</span></div>
                <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8174ed" stopOpacity={0.2}/><stop offset="100%" stopColor="#8174ed" stopOpacity={0}/></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#36b9a5" stopOpacity={0.18}/><stop offset="100%" stopColor="#36b9a5" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f5"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#9299aa", fontSize: 12 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: "#9299aa", fontSize: 11 }} tickFormatter={v => `${v / 1000}k`}/><Tooltip formatter={(v) => money(Number(v))} contentStyle={{ border: "1px solid #edf0f5", borderRadius: 12, boxShadow: "0 8px 24px #1c23400d" }}/><Area type="monotone" dataKey="income" name="Income" stroke="#8174ed" strokeWidth={2.5} fill="url(#incomeFill)"/><Area type="monotone" dataKey="expenses" name="Expenses" stroke="#36b9a5" strokeWidth={2.5} fill="url(#expenseFill)"/></AreaChart></ResponsiveContainer></div>
              </section>
              <section className="panel budget-panel">
                <div className="panel-heading"><div><h2>Monthly budget</h2><p>Your spending limit</p></div><button className="more-button" onClick={() => setTab("Budgets")}><MoreHorizontal size={20}/></button></div>
                <div className="budget-total"><strong>{money(expenses)}</strong><span>of {money(budget)}</span></div>
                <div className="progress-track"><div className={`progress-fill ${budgetPercent >= 100 ? "over" : ""}`} style={{ width: `${budgetPercent}%` }}/></div>
                <div className="budget-meta"><span>{Math.round(budgetPercent)}% used</span><span>{money(Math.max(budget - expenses, 0))} left</span></div>
                <div className="budget-note"><div className="note-icon"><TrendingUp size={17}/></div><p>{expenses > budget ? "You've passed your monthly spending limit. Review your expenses to get back on track." : `You have ${money(Math.max(budget - expenses, 0))} left to spend this month. Keep it up!`}</p></div>
                <button className="text-button" onClick={() => setTab("Budgets")}>Manage budget <ArrowUpRight size={15}/></button>
              </section>
            </div>
            <div className="content-grid lower-grid">
              <section className="panel transactions-panel">
                <div className="panel-heading"><div><h2>Recent transactions</h2><p>Your latest money movements</p></div><button className="text-button" onClick={() => setTab("Transactions")}>View all <ArrowUpRight size={15}/></button></div>
                <TransactionList items={[...transactions].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 5)} onEdit={openEdit} onDelete={deleteTransaction}/>
              </section>
              <section className="panel category-panel">
                <div className="panel-heading"><div><h2>Spending by category</h2><p>This month's breakdown</p></div><MoreHorizontal size={20} className="muted-icon"/></div>
                {categoryData.length ? <><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={78} paddingAngle={3} stroke="none">{categoryData.map((entry, i) => <Cell key={entry.name} fill={palette[i % palette.length]}/>)}</Pie><Tooltip formatter={v => money(Number(v))}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{money(expenses)}</strong><span>Total spent</span></div></div><div className="category-legend">{categoryData.slice(0, 4).map((c, i) => <div key={c.name}><span><i style={{ background: palette[i % palette.length] }}/>{c.name}</span><strong>{money(c.value)}</strong></div>)}</div></> : <EmptyState text="Add an expense to see your category breakdown."/>}
              </section>
            </div>
          </>}

          {tab === "Transactions" && <section className="panel full-panel">
            <div className="filter-row"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..."/></div><select value={period} onChange={e => setPeriod(e.target.value)}><option>This month</option><option>Last month</option><option>All time</option></select><select value={filterType} onChange={e => setFilterType(e.target.value)}><option>All</option><option>Income</option><option>Expense</option></select><select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}><option>All</option>{categories.map(c => <option key={c}>{c}</option>)}</select><button className="outline-button" onClick={exportCSV}><Download size={16}/> Export CSV</button></div>
            <div className="table-summary"><span>{visibleTransactions.length} transactions found</span><span>Showing amounts in AED</span></div>
            <TransactionTable items={visibleTransactions} onEdit={openEdit} onDelete={deleteTransaction}/>
          </section>}

          {tab === "Budgets" && <div className="budget-page-grid"><section className="panel budget-editor"><div className="panel-heading"><div><h2>Monthly spending limit</h2><p>Choose how much you want to spend each month.</p></div><div className="round-icon purple"><Target size={19}/></div></div><div className="budget-edit-value">{money(budget)}</div><label className="field-label" htmlFor="budget">Monthly budget (AED)</label><input id="budget" className="budget-input" type="number" min="0" value={budget} onChange={async e => { const value=Math.max(0,Number(e.target.value)); setBudget(value); await fetch("/api/budget",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({monthlyLimit:value})}); }}/><input className="budget-range" type="range" min="500" max="15000" step="100" value={Math.min(Math.max(budget, 500), 15000)} onChange={async e => { const value=Number(e.target.value); setBudget(value); await fetch("/api/budget",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({monthlyLimit:value})}); }}/><div className="range-labels"><span>AED 500</span><span>AED 15,000</span></div><button className="primary-button" onClick={() => alert("Your budget is saved automatically.")}><Check size={16}/> Save budget</button></section><section className="panel budget-overview"><h2>Budget overview</h2><p className="subtle">Your progress for this month</p><div className="budget-total big"><strong>{money(expenses)}</strong><span>spent of {money(budget)}</span></div><div className="progress-track tall"><div className={`progress-fill ${budgetPercent >= 100 ? "over" : ""}`} style={{ width: `${budgetPercent}%` }}/></div><div className="budget-meta"><span>{Math.round(budgetPercent)}% used</span><span>{money(Math.max(budget - expenses, 0))} remaining</span></div><div className="budget-status">{expenses > budget ? "You are over budget" : "You're within your budget"}</div></section></div>}

          {tab === "Reports" && <div className="reports-grid"><section className="panel report-chart"><div className="panel-heading"><div><h2>Income vs expenses</h2><p>Monthly comparison for the last 6 months</p></div><span className="soft-tag">AED</span></div><div className="chart-wrap tall-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f5"/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip formatter={v => money(Number(v))}/><Area type="monotone" dataKey="income" stroke="#8174ed" fill="#8174ed22" strokeWidth={2.5}/><Area type="monotone" dataKey="expenses" stroke="#36b9a5" fill="#36b9a522" strokeWidth={2.5}/></AreaChart></ResponsiveContainer></div></section><section className="panel report-categories"><h2>Expense categories</h2><p className="subtle">Current month</p>{categoryData.length ? categoryData.map((c,i)=><div className="report-category" key={c.name}><div><span><i style={{background:palette[i%palette.length]}}/>{c.name}</span><strong>{money(c.value)}</strong></div><div className="mini-track"><i style={{width:`${expenses ? c.value/expenses*100 : 0}%`,background:palette[i%palette.length]}}/></div></div>) : <EmptyState text="No expenses recorded this month yet."/>}</section></div>}

          {tab === "Settings" && <section className="panel settings-panel">
            <div className="panel-heading"><div><h2>Preferences</h2><p>Customize your PocketWise workspace.</p></div></div><div className="setting-row"><div><strong>Currency</strong><span>All amounts are displayed in UAE Dirham (AED).</span></div><span className="setting-value">AED · د.إ</span></div>
            <div className="setting-row">
              <div><strong>Data storage</strong><span>Your transactions and budget are stored in your account database.</span></div><span className="saved-status"><i/> Cloud storage</span></div>
          
          <div className="setting-row"><div><strong>Export transactions</strong><span>Download your visible transactions as a CSV file.</span></div><button className="outline-button" onClick={exportCSV}><Download size={15}/> Export CSV</button></div><div className="setting-row danger-row"><div><strong>Reset demo data</strong><span>Replace your current transactions with the original sample data.</span></div><button className="danger-button" onClick={resetDemo}>Reset data</button></div></section>}
          
          <footer className="footer"><span>© 2026 PocketWise</span><span>Made for mindful money management <span className="footer-heart">♥</span></span></footer>
        </div>
      </section>

      {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModalOpen(false); }}><form className="transaction-modal" onSubmit={saveTransaction}>
        <div className="modal-heading"><div><span className="eyebrow">{editing ? "UPDATE ENTRY" : "NEW ENTRY"}</span><h2>{editing ? "Edit transaction" : "Add transaction"}</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={19}/></button></div>
        <div className="type-switch"><button type="button" className={form.type === "expense" ? "selected expense-selected" : ""} onClick={() => setForm({...form,type:"expense"})}><ArrowUpRight size={16}/> Expense</button><button type="button" className={form.type === "income" ? "selected income-selected" : ""} onClick={() => setForm({...form,type:"income"})}><ArrowDownLeft size={16}/> Income</button></div>
        <label className="field-label">Transaction title<input required autoFocus value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="e.g. Grocery shopping"/></label>
        <label className="field-label">Amount (AED)<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={e => setForm({...form,amount:e.target.value})} placeholder="0.00"/></label>
        <div className="form-two"><label className="field-label">Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label className="field-label">Date<input required type="date" value={form.date} onChange={e => setForm({...form,date:e.target.value})}/></label></div>
        <label className="field-label">Note <span className="optional">(optional)</span><textarea rows={3} value={form.note} onChange={e => setForm({...form,note:e.target.value})} placeholder="Add a short note..."/></label>
        <div className="modal-actions"><button type="button" className="outline-button" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary-button" type="submit">{editing ? "Save changes" : "Add transaction"}</button></div>
      </form></div>}
    </main>
  );
}

function StatCard({ label, value, change, icon, tone }: { label: string; value: string; change: string; icon: React.ReactNode; tone: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}>{icon}</div></div><strong className="stat-value">{value}</strong><span className="stat-change">{change}</span></div>;
}

function TransactionList({ items, onEdit, onDelete }: { items: Transaction[]; onEdit: (t: Transaction) => void; onDelete: (id: string) => void }) {
  if (!items.length) return <EmptyState text="No transactions yet. Add your first transaction to get started."/>;
  return <div className="recent-list">{items.map(t => <TransactionRow key={t.id} item={t} onEdit={onEdit} onDelete={onDelete}/>)}</div>;
}

function TransactionTable({ items, onEdit, onDelete }: { items: Transaction[]; onEdit: (t: Transaction) => void; onDelete: (id: string) => void }) {
  if (!items.length) return <EmptyState text="No transactions match your filters."/>;
  return <div className="table-scroll"><table className="transactions-table"><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th><th>TYPE</th><th/></tr></thead><tbody>{items.map(t => {
    const Icon = categoryIcons[t.category] || Gift;
    return <tr key={t.id}><td><div className="transaction-name"><div className={`transaction-icon ${t.type}`}><Icon size={17}/></div><div><strong>{t.title}</strong><span>{t.note || "—"}</span></div></div></td><td>{t.category}</td><td>{new Date(`${t.date}T12:00:00`).toLocaleDateString("en", {day:"2-digit",month:"short",year:"numeric"})}</td><td className={`amount-cell ${t.type}`}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</td><td><span className={`type-badge ${t.type}`}>{t.type}</span></td><td><div className="row-actions"><button onClick={() => onEdit(t)} aria-label="Edit"><Pencil size={15}/></button><button onClick={() => onDelete(t.id)} aria-label="Delete"><Trash2 size={15}/></button></div></td></tr>;
  })}</tbody></table></div>;
}

function TransactionRow({ item, onEdit, onDelete }: { item: Transaction; onEdit: (t: Transaction) => void; onDelete: (id: string) => void }) {
  const Icon = categoryIcons[item.category] || Gift;
  return <div className="recent-row"><div className={`transaction-icon ${item.type}`}><Icon size={17}/></div><div className="recent-info"><strong>{item.title}</strong><span>{item.category} · {new Date(`${item.date}T12:00:00`).toLocaleDateString("en",{day:"2-digit",month:"short"})}</span></div><div className={`recent-amount ${item.type}`}>{item.type === "income" ? "+" : "−"}{money(item.amount)}</div><div className="row-actions"><button onClick={() => onEdit(item)} aria-label="Edit"><Pencil size={14}/></button><button onClick={() => onDelete(item.id)} aria-label="Delete"><Trash2 size={14}/></button></div></div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="empty-state"><div><SlidersHorizontal size={21}/></div><p>{text}</p></div>;
}
