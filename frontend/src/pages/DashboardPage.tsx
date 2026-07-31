import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import {
  fetchTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  setFilters,
  optimisticDelete,
  optimisticUpdate,
} from '../features/transactions/slice';
import {
  fetchBudgetSummaries,
} from '../features/budgets/slice';
import { fetchCategories as fetchCategoryList } from '../features/categories/slice';
import {
  fetchSummary,
  fetchMonthly,
  fetchCategories as fetchCategoryBreakdown,
  fetchWeekly,
  fetchTrend,
} from '../features/analytics/slice';
import { TransactionForm } from '../features/transactions/components/TransactionForm';
import { TransactionList } from '../features/transactions/components/TransactionList';
import { TransactionFilters } from '../features/transactions/components/TransactionFilters';
import { Pagination } from '../features/transactions/components/Pagination';
import { clearAuth } from '../features/auth/slice';
import {
  LogOut, Plus, X, TrendingUp, TrendingDown, Wallet,
  User as UserIcon, AlertTriangle, PiggyBank,
  Sun, Moon, Menu, LayoutDashboard, Target,
} from 'lucide-react';
import type { Transaction, CreateTransactionData } from '../features/transactions/types';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area,
} from 'recharts';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const FALLBACK_COLORS = [
  '#6366F1', '#8B5CF6', '#EC4899', '#F43F5E', '#F97316',
  '#EAB308', '#22C55E', '#14B8A6', '#06B6D4', '#3B82F6',
];

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { items: transactions, page, totalPages, filters, loading } = useSelector(
    (state: RootState) => state.transactions
  );
  const { summaries: budgetSummaries } = useSelector((state: RootState) => state.budgets);
  const { summary, monthly, categories: categoryBreakdown, weekly, trend } = useSelector(
    (state: RootState) => state.analytics
  );

  const { theme, toggleTheme } = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const now = useMemo(() => new Date(), []);

  useEffect(() => {
    dispatch(fetchTransactions(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    dispatch(fetchCategoryList());
    dispatch(fetchBudgetSummaries({ month: now.getMonth() + 1, year: now.getFullYear() }));
    dispatch(fetchSummary());
    dispatch(fetchMonthly(now.getFullYear()));
    dispatch(fetchCategoryBreakdown({ month: now.getMonth() + 1, year: now.getFullYear() }));
    dispatch(fetchWeekly(8));
    dispatch(fetchTrend(12));
  }, [dispatch, now]);

  const handleLogout = () => {
    dispatch(clearAuth());
    navigate('/login');
  };

  const handleFilterChange = (newFilters: any) => {
    dispatch(setFilters({ ...newFilters, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    dispatch(setFilters({ page: newPage }));
  };

  const handleAddClick = () => {
    setEditingTx(undefined);
    setIsModalOpen(true);
  };

  const handleEditClick = (tx: Transaction) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      dispatch(optimisticDelete(id));
      const result = await dispatch(deleteTransaction(id));
      if (deleteTransaction.rejected.match(result)) {
        dispatch(fetchTransactions(filters));
        alert('Failed to delete transaction. Rolled back.');
      } else {
        dispatch(fetchSummary());
        dispatch(fetchMonthly(now.getFullYear()));
        dispatch(fetchCategoryBreakdown({ month: now.getMonth() + 1, year: now.getFullYear() }));
        dispatch(fetchWeekly(8));
        dispatch(fetchTrend(12));
      }
    }
  };

  const handleFormSubmit = async (formData: CreateTransactionData) => {
    setIsModalOpen(false);

    if (editingTx) {
      const updatedTx: Transaction = {
        ...editingTx,
        ...formData,
        updated_at: new Date().toISOString(),
      };
      dispatch(optimisticUpdate(updatedTx));

      const result = await dispatch(updateTransaction({ id: editingTx.id, data: formData }));
      if (updateTransaction.rejected.match(result)) {
        dispatch(fetchTransactions(filters));
        alert('Failed to update transaction. Rolled back.');
      }
    } else {
      const result = await dispatch(createTransaction(formData));
      if (createTransaction.rejected.match(result)) {
        alert('Failed to create transaction. Please try again.');
      }
    }
    dispatch(fetchSummary());
    dispatch(fetchMonthly(now.getFullYear()));
    dispatch(fetchCategoryBreakdown({ month: now.getMonth() + 1, year: now.getFullYear() }));
    dispatch(fetchWeekly(8));
    dispatch(fetchTrend(12));
  };

  // --- Chart Data ---
  const monthlyChartData = monthly.map((m) => ({
    name: MONTH_NAMES[m.month - 1],
    Income: m.income,
    Expense: m.expense,
  }));

  const pieData = categoryBreakdown.map((c, i) => ({
    name: c.category_name,
    value: c.total,
    color: c.category_color || FALLBACK_COLORS[i % FALLBACK_COLORS.length],
  }));

  const weeklyChartData = weekly.map((w) => {
    const d = new Date(w.week_start);
    return {
      name: `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}`,
      Spending: w.total,
    };
  });

  const trendChartData = trend.map((t) => ({
    name: `${MONTH_NAMES[t.month - 1]} ${String(t.year).slice(2)}`,
    Income: t.income,
    Expense: t.expense,
  }));

  const totalPieValue = pieData.reduce((s, d) => s + d.value, 0);

  const chartTooltipStyle: React.CSSProperties = {
    background: 'var(--surface-0)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    padding: '10px 14px',
    boxShadow: 'var(--shadow-lg)',
    fontSize: '0.8125rem',
    lineHeight: 1.6,
  };

  const ChartTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={chartTooltipStyle}>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</p>
          {payload.map((p: any, i: number) => (
            <p key={i} style={{ color: p.color, fontWeight: 500 }}>
              {p.name}: ${p.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const axisTickStyle = { fontSize: 11, fill: 'var(--text-tertiary)', fontFamily: 'Inter' };

  // Stat cards data
  const stats = [
    {
      label: 'Total Income',
      value: summary?.total_income ?? 0,
      format: 'currency',
      color: 'var(--success-600)',
      bg: 'var(--success-50)',
      icon: TrendingUp,
    },
    {
      label: 'Total Expenses',
      value: summary?.total_expense ?? 0,
      format: 'currency',
      color: 'var(--danger-500)',
      bg: 'var(--danger-50)',
      icon: TrendingDown,
    },
    {
      label: 'Current Balance',
      value: summary?.balance ?? 0,
      format: 'currency',
      color: (summary?.balance ?? 0) >= 0 ? 'var(--brand-500)' : 'var(--danger-500)',
      bg: 'var(--brand-50)',
      icon: Wallet,
    },
    {
      label: 'Savings Rate',
      value: summary?.savings_rate ?? 0,
      format: 'percent',
      color: '#8b5cf6',
      bg: '#f5f3ff',
      icon: PiggyBank,
    },
  ];

  const alertBudgets = budgetSummaries.filter(s => (s.spent_amount / s.amount) * 100 >= s.alert_threshold);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-1)', display: 'flex', flexDirection: 'column' }} id="dashboard-page">
      {/* ============ NAVBAR ============ */}
      <header
        style={{
          background: 'var(--surface-0)',
          borderBottom: '1px solid var(--border-default)',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo + Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
              onClick={() => navigate('/dashboard')}
              id="nav-logo"
            >
              <div style={{
                background: 'linear-gradient(135deg, var(--brand-500), var(--brand-600))',
                padding: 7,
                borderRadius: 'var(--radius-md)',
                display: 'flex',
              }}>
                <Wallet style={{ width: 18, height: 18, color: 'white' }} />
              </div>
              <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Marcari</span>
            </div>

            {/* Desktop nav */}
            <nav className="hidden md:flex" style={{ gap: 4 }}>
              <button
                className="btn-ghost"
                style={{
                  background: 'var(--brand-50)',
                  color: 'var(--brand-600)',
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  gap: 6,
                }}
                id="nav-dashboard"
              >
                <LayoutDashboard style={{ width: 15, height: 15 }} />
                Dashboard
              </button>
              <button
                onClick={() => navigate('/budgets')}
                className="btn-ghost"
                style={{ fontSize: '0.8125rem', padding: '6px 14px', borderRadius: 'var(--radius-full)', gap: 6 }}
                id="nav-budgets"
              >
                <Target style={{ width: 15, height: 15 }} />
                Budgets
              </button>
            </nav>
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={toggleTheme}
              className="btn-ghost"
              style={{ padding: 8, borderRadius: 'var(--radius-md)' }}
              title="Toggle theme"
              id="theme-toggle"
            >
              {theme === 'dark' ? <Sun style={{ width: 17, height: 17 }} /> : <Moon style={{ width: 17, height: 17 }} />}
            </button>

            <div className="hidden sm:flex items-center gap-2" style={{ padding: '4px 10px', borderRadius: 'var(--radius-full)', background: 'var(--surface-2)' }}>
              <div style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--brand-400), var(--brand-600))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <UserIcon style={{ width: 13, height: 13, color: 'white' }} />
              </div>
              <span className="text-caption" style={{ color: 'var(--text-secondary)', maxWidth: 140 }} className="truncate">{user?.email}</span>
            </div>

            <button
              onClick={handleLogout}
              className="btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.8125rem', gap: 5 }}
              id="logout-btn"
            >
              <LogOut style={{ width: 14, height: 14 }} />
              <span className="hidden sm:inline">Logout</span>
            </button>

            {/* Mobile menu */}
            <button
              className="md:hidden btn-ghost"
              style={{ padding: 8 }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              id="mobile-menu-toggle"
            >
              <Menu style={{ width: 20, height: 20 }} />
            </button>
          </div>
        </div>

        {/* Mobile nav dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden animate-slide-down" style={{ borderTop: '1px solid var(--border-subtle)', padding: '8px 16px' }}>
            <button
              className="btn-ghost w-full"
              style={{
                justifyContent: 'flex-start', padding: '10px 12px', fontSize: '0.875rem',
                background: 'var(--brand-50)', color: 'var(--brand-600)', fontWeight: 600,
                borderRadius: 'var(--radius-md)', gap: 8, marginBottom: 4,
              }}
              onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }}
            >
              <LayoutDashboard style={{ width: 16, height: 16 }} /> Dashboard
            </button>
            <button
              className="btn-ghost w-full"
              style={{ justifyContent: 'flex-start', padding: '10px 12px', fontSize: '0.875rem', borderRadius: 'var(--radius-md)', gap: 8 }}
              onClick={() => { navigate('/budgets'); setMobileMenuOpen(false); }}
            >
              <Target style={{ width: 16, height: 16 }} /> Budgets
            </button>
          </div>
        )}
      </header>

      {/* ============ MAIN CONTENT ============ */}
      <main style={{ flex: 1, maxWidth: 1200, width: '100%', margin: '0 auto', padding: '32px 24px' }}>

        {/* ====== STAT CARDS ====== */}
        <div
          className="stagger-children"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
            marginBottom: 28,
          }}
        >
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="card"
                style={{ padding: '20px 22px', position: 'relative', overflow: 'hidden' }}
              >
                {/* Subtle accent bar */}
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                  background: `linear-gradient(90deg, ${stat.color}, transparent)`,
                  opacity: 0.6,
                }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p className="text-overline" style={{ color: 'var(--text-tertiary)', marginBottom: 6 }}>{stat.label}</p>
                    <p className="tabular-nums animate-count" style={{
                      fontSize: '1.625rem',
                      fontWeight: 700,
                      color: stat.color,
                      letterSpacing: '-0.02em',
                      lineHeight: 1.2,
                    }}>
                      {stat.format === 'currency'
                        ? `$${stat.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                        : `${stat.value.toFixed(1)}%`
                      }
                    </p>
                  </div>
                  <div style={{
                    width: 38,
                    height: 38,
                    borderRadius: 'var(--radius-md)',
                    background: stat.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Icon style={{ width: 18, height: 18, color: stat.color }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ====== BUDGET ALERTS ====== */}
        {alertBudgets.length > 0 && (
          <div
            className="animate-fade-up"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '14px 18px',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--warning-50)',
              border: '1px solid var(--warning-100)',
              marginBottom: 28,
            }}
          >
            <AlertTriangle style={{ width: 18, height: 18, color: 'var(--warning-600)', flexShrink: 0, marginTop: 1 }} />
            <div>
              <p className="text-subheading" style={{ color: 'var(--warning-600)', marginBottom: 4 }}>Budget Alert</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {alertBudgets.map(s => {
                  const percent = ((s.spent_amount / s.amount) * 100).toFixed(0);
                  return (
                    <span key={s.id} className="badge" style={{
                      background: 'color-mix(in srgb, var(--warning-500) 12%, transparent)',
                      color: 'var(--warning-600)',
                      border: '1px solid var(--warning-100)',
                      fontSize: '0.75rem',
                    }}>
                      {s.category?.name || 'Unknown'}: {percent}%
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ====== CHARTS GRID ====== */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
            gap: 16,
            marginBottom: 36,
          }}
          className="stagger-children"
        >
          {/* Chart 1: Monthly Income vs Expense */}
          <div className="card" style={{ padding: '22px 22px 16px' }}>
            <h3 className="text-subheading" style={{ color: 'var(--text-primary)', marginBottom: 20 }}>Monthly Overview</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyChartData} barGap={2}>
                <XAxis dataKey="name" tick={axisTickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} width={50} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)', radius: 6 }} />
                <Bar dataKey="Income" fill="var(--success-500)" radius={[5, 5, 0, 0]} maxBarSize={24} />
                <Bar dataKey="Expense" fill="var(--danger-500)" radius={[5, 5, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 8 }}>
              <span className="text-caption flex items-center gap-1.5">
                <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--success-500)' }} />
                Income
              </span>
              <span className="text-caption flex items-center gap-1.5">
                <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--danger-500)' }} />
                Expense
              </span>
            </div>
          </div>

          {/* Chart 2: Expense by Category (Donut) */}
          <div className="card" style={{ padding: '22px 22px 16px' }}>
            <h3 className="text-subheading" style={{ color: 'var(--text-primary)', marginBottom: 20 }}>Spending Breakdown</h3>
            {pieData.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260, color: 'var(--text-tertiary)' }} className="text-body">
                No expense data this month
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <ResponsiveContainer width="55%" height={260}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`$${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 'Amount']}
                      contentStyle={{ ...chartTooltipStyle, padding: '8px 12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto', paddingRight: 4 }}>
                  {pieData.map((entry, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem' }}>
                      <span style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        backgroundColor: entry.color,
                        flexShrink: 0,
                      }} />
                      <span style={{ color: 'var(--text-primary)', flex: 1 }} className="truncate">{entry.name}</span>
                      <span className="tabular-nums" style={{ color: 'var(--text-tertiary)', fontWeight: 550 }}>
                        {totalPieValue > 0 ? ((entry.value / totalPieValue) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Chart 3: Weekly Spending */}
          <div className="card" style={{ padding: '22px 22px 16px' }}>
            <h3 className="text-subheading" style={{ color: 'var(--text-primary)', marginBottom: 20 }}>Weekly Spending</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={weeklyChartData}>
                <defs>
                  <linearGradient id="weeklyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-500)" stopOpacity={1} />
                    <stop offset="100%" stopColor="var(--brand-400)" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={axisTickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} width={50} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)', radius: 6 }} />
                <Bar dataKey="Spending" fill="url(#weeklyGrad)" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Chart 4: 12-Month Trend */}
          <div className="card" style={{ padding: '22px 22px 16px' }}>
            <h3 className="text-subheading" style={{ color: 'var(--text-primary)', marginBottom: 20 }}>12-Month Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trendChartData}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--success-500)" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="var(--success-500)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--danger-500)" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="var(--danger-500)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ ...axisTickStyle, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} width={50} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="Income" stroke="var(--success-500)" strokeWidth={2} fill="url(#incGrad)" dot={false} />
                <Area type="monotone" dataKey="Expense" stroke="var(--danger-500)" strokeWidth={2} fill="url(#expGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 8 }}>
              <span className="text-caption flex items-center gap-1.5">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success-500)' }} />
                Income
              </span>
              <span className="text-caption flex items-center gap-1.5">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--danger-500)' }} />
                Expense
              </span>
            </div>
          </div>
        </div>

        {/* ====== TRANSACTIONS SECTION ====== */}
        <div style={{ marginBottom: 12 }}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center" style={{ gap: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2 className="text-heading" style={{ color: 'var(--text-primary)' }}>Transactions</h2>
              {transactions.length > 0 && (
                <span className="badge badge-brand" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {transactions.length}
                </span>
              )}
            </div>
            <button
              onClick={handleAddClick}
              className="btn-primary"
              style={{ fontSize: '0.8125rem', padding: '8px 16px' }}
              id="add-transaction-btn"
            >
              <Plus style={{ width: 16, height: 16 }} />
              Add Transaction
            </button>
          </div>

          <TransactionFilters filters={filters} onChange={handleFilterChange} />
        </div>

        <div>
          <TransactionList
            transactions={transactions}
            loading={loading && transactions.length === 0}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </main>

      {/* ============ MODAL ============ */}
      {isModalOpen && (
        <div
          className="modal-overlay"
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(4px)',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div
            className="modal-content card"
            style={{
              maxWidth: 460, width: '100%', padding: '24px 28px',
              margin: '0 16px',
              boxShadow: 'var(--shadow-modal)',
            }}
          >
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              paddingBottom: 16, marginBottom: 20,
              borderBottom: '1px solid var(--border-subtle)',
            }}>
              <h3 className="text-heading" style={{ color: 'var(--text-primary)' }}>
                {editingTx ? 'Edit Transaction' : 'New Transaction'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="btn-ghost"
                style={{ padding: 6, borderRadius: 'var(--radius-sm)' }}
                id="modal-close"
              >
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <TransactionForm
              onSubmit={handleFormSubmit}
              initialData={editingTx}
              onCancel={() => setIsModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
