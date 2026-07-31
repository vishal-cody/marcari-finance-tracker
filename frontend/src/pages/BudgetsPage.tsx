import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import {
  fetchCategories,
  createCategory,
  deleteCategory,
} from '../features/categories/slice';
import {
  fetchBudgetSummaries,
  createBudget,
} from '../features/budgets/slice';
import { clearAuth } from '../features/auth/slice';
import {
  LogOut, Plus, X, Wallet, User as UserIcon, Tag,
  AlertTriangle, ChevronLeft, ChevronRight,
  Sun, Moon, Menu, LayoutDashboard, Target, PiggyBank,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function BudgetsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { items: categories } = useSelector((state: RootState) => state.categories);
  const { summaries: budgetSummaries } = useSelector((state: RootState) => state.budgets);
  const { theme, toggleTheme } = useTheme();

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [categoryName, setCategoryName] = useState('');
  const [categoryColor, setCategoryColor] = useState('#6366f1');

  const [budgetCategoryId, setBudgetCategoryId] = useState<number>(0);
  const [budgetAmount, setBudgetAmount] = useState<number>(0);
  const [budgetAlertThreshold, setBudgetAlertThreshold] = useState<number>(80);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchBudgetSummaries({ month: currentMonth, year: currentYear }));
  }, [dispatch, currentMonth, currentYear]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(y => y - 1);
    } else {
      setCurrentMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(y => y + 1);
    } else {
      setCurrentMonth(m => m + 1);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName) return;
    await dispatch(createCategory({ name: categoryName, color: categoryColor }));
    setIsCategoryModalOpen(false);
    setCategoryName('');
  };

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!budgetCategoryId || !budgetAmount) return;
    await dispatch(createBudget({
      category_id: budgetCategoryId,
      amount: budgetAmount,
      month: currentMonth,
      year: currentYear,
      alert_threshold: budgetAlertThreshold,
    }));
    dispatch(fetchBudgetSummaries({ month: currentMonth, year: currentYear }));
    setIsBudgetModalOpen(false);
    setBudgetAmount(0);
    setBudgetCategoryId(0);
  };

  const handleLogout = () => {
    dispatch(clearAuth());
    navigate('/login');
  };

  const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long' });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-1)', display: 'flex', flexDirection: 'column' }} id="budgets-page">
      {/* ============ NAVBAR ============ */}
      <header style={{ background: 'var(--surface-0)', borderBottom: '1px solid var(--border-default)', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('/dashboard')} id="nav-logo">
              <div style={{ background: 'linear-gradient(135deg, var(--brand-500), var(--brand-600))', padding: 7, borderRadius: 'var(--radius-md)', display: 'flex' }}>
                <Wallet style={{ width: 18, height: 18, color: 'white' }} />
              </div>
              <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Marcari</span>
            </div>

            <nav className="hidden md:flex" style={{ gap: 4 }}>
              <button onClick={() => navigate('/dashboard')} className="btn-ghost" style={{ fontSize: '0.8125rem', padding: '6px 14px', borderRadius: 'var(--radius-full)', gap: 6 }} id="nav-dashboard">
                <LayoutDashboard style={{ width: 15, height: 15 }} /> Dashboard
              </button>
              <button className="btn-ghost" style={{ background: 'var(--brand-50)', color: 'var(--brand-600)', fontWeight: 600, fontSize: '0.8125rem', padding: '6px 14px', borderRadius: 'var(--radius-full)', gap: 6 }} id="nav-budgets">
                <Target style={{ width: 15, height: 15 }} /> Budgets
              </button>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={toggleTheme} className="btn-ghost" style={{ padding: 8, borderRadius: 'var(--radius-md)' }} title="Toggle theme" id="theme-toggle">
              {theme === 'dark' ? <Sun style={{ width: 17, height: 17 }} /> : <Moon style={{ width: 17, height: 17 }} />}
            </button>
            <div className="hidden sm:flex items-center gap-2" style={{ padding: '4px 10px', borderRadius: 'var(--radius-full)', background: 'var(--surface-2)' }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg, var(--brand-400), var(--brand-600))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserIcon style={{ width: 13, height: 13, color: 'white' }} />
              </div>
              <span className="text-caption truncate" style={{ color: 'var(--text-secondary)', maxWidth: 140 }}>{user?.email}</span>
            </div>
            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8125rem', gap: 5 }} id="logout-btn">
              <LogOut style={{ width: 14, height: 14 }} />
              <span className="hidden sm:inline">Logout</span>
            </button>
            <button className="md:hidden btn-ghost" style={{ padding: 8 }} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} id="mobile-menu-toggle">
              <Menu style={{ width: 20, height: 20 }} />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden animate-slide-down" style={{ borderTop: '1px solid var(--border-subtle)', padding: '8px 16px' }}>
            <button className="btn-ghost w-full" style={{ justifyContent: 'flex-start', padding: '10px 12px', fontSize: '0.875rem', borderRadius: 'var(--radius-md)', gap: 8, marginBottom: 4 }} onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }}>
              <LayoutDashboard style={{ width: 16, height: 16 }} /> Dashboard
            </button>
            <button className="btn-ghost w-full" style={{ justifyContent: 'flex-start', padding: '10px 12px', fontSize: '0.875rem', background: 'var(--brand-50)', color: 'var(--brand-600)', fontWeight: 600, borderRadius: 'var(--radius-md)', gap: 8 }} onClick={() => { navigate('/budgets'); setMobileMenuOpen(false); }}>
              <Target style={{ width: 16, height: 16 }} /> Budgets
            </button>
          </div>
        )}
      </header>

      {/* ============ MAIN ============ */}
      <main style={{ flex: 1, maxWidth: 1200, width: '100%', margin: '0 auto', padding: '32px 24px' }}>

        {/* === CATEGORIES === */}
        <section className="card animate-fade-up" style={{ padding: '24px 28px', marginBottom: 24 }} id="categories-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Tag style={{ width: 16, height: 16, color: 'var(--text-tertiary)' }} />
              </div>
              <h2 className="text-heading" style={{ color: 'var(--text-primary)' }}>Categories</h2>
            </div>
            <button onClick={() => setIsCategoryModalOpen(true)} className="btn-secondary" style={{ fontSize: '0.8125rem', padding: '7px 14px', gap: 5 }} id="add-category-btn">
              <Plus style={{ width: 15, height: 15 }} /> Add
            </button>
          </div>

          {categories.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px 16px' }}>
              <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Tag style={{ width: 20, height: 20, color: 'var(--text-tertiary)' }} />
              </div>
              <p className="text-subheading" style={{ color: 'var(--text-primary)', marginBottom: 4 }}>No categories yet</p>
              <p className="text-body" style={{ color: 'var(--text-tertiary)' }}>Create a category to start organizing your spending.</p>
            </div>
          ) : (
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {categories.map((cat) => (
                <span
                  key={cat.id}
                  className="badge group"
                  style={{
                    padding: '5px 12px',
                    fontSize: '0.8125rem',
                    fontWeight: 550,
                    background: `${cat.color || '#6366f1'}10`,
                    color: 'var(--text-primary)',
                    border: `1px solid ${cat.color || '#6366f1'}25`,
                    borderRadius: 'var(--radius-full)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    cursor: 'default',
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: cat.color || '#6366f1', flexShrink: 0 }} />
                  {cat.name}
                  <button
                    onClick={() => dispatch(deleteCategory(cat.id))}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ marginLeft: 2, display: 'flex', cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
                    title="Remove"
                    id={`delete-cat-${cat.id}`}
                  >
                    <X style={{ width: 13, height: 13, color: 'var(--text-tertiary)' }} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* === BUDGETS === */}
        <section className="card animate-fade-up" style={{ padding: '24px 28px' }} id="budgets-section">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center" style={{ gap: 12, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h2 className="text-heading" style={{ color: 'var(--text-primary)' }}>Monthly Budgets</h2>
              {/* Month selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 4px', borderRadius: 'var(--radius-full)', background: 'var(--surface-2)' }}>
                <button onClick={handlePrevMonth} className="btn-ghost" style={{ padding: 4, borderRadius: 'var(--radius-sm)' }} id="prev-month">
                  <ChevronLeft style={{ width: 15, height: 15 }} />
                </button>
                <span className="text-caption tabular-nums" style={{ minWidth: 100, textAlign: 'center', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {monthName} {currentYear}
                </span>
                <button onClick={handleNextMonth} className="btn-ghost" style={{ padding: 4, borderRadius: 'var(--radius-sm)' }} id="next-month">
                  <ChevronRight style={{ width: 15, height: 15 }} />
                </button>
              </div>
            </div>

            <button onClick={() => setIsBudgetModalOpen(true)} className="btn-primary" style={{ fontSize: '0.8125rem', padding: '8px 16px', gap: 6 }} id="set-budget-btn">
              <Plus style={{ width: 15, height: 15 }} /> Set Budget
            </button>
          </div>

          {budgetSummaries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px' }}>
              <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-lg)', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <PiggyBank style={{ width: 24, height: 24, color: 'var(--text-tertiary)' }} />
              </div>
              <p className="text-subheading" style={{ color: 'var(--text-primary)', marginBottom: 4 }}>No budgets for {monthName}</p>
              <p className="text-body" style={{ color: 'var(--text-tertiary)', maxWidth: 300, margin: '0 auto' }}>
                Set spending limits for your categories to track how you're doing.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {budgetSummaries.map((summary) => {
                const percentSpent = Math.min((summary.spent_amount / summary.amount) * 100, 100);
                const isWarning = percentSpent >= summary.alert_threshold;
                const isOver = percentSpent >= 100;

                const barColor = isOver
                  ? 'var(--danger-500)'
                  : isWarning
                    ? 'var(--warning-500)'
                    : 'var(--success-500)';

                return (
                  <div
                    key={summary.id}
                    className="card"
                    style={{ padding: '18px 20px', border: isOver ? '1px solid var(--danger-100)' : undefined }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: summary.category?.color || '#6366f1', flexShrink: 0 }} />
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <h3 className="text-subheading" style={{ color: 'var(--text-primary)' }}>{summary.category?.name || 'Unknown'}</h3>
                            {isWarning && !isOver && <AlertTriangle style={{ width: 14, height: 14, color: 'var(--warning-500)' }} />}
                            {isOver && <AlertTriangle style={{ width: 14, height: 14, color: 'var(--danger-500)' }} />}
                          </div>
                          <p className="text-caption tabular-nums" style={{ color: 'var(--text-tertiary)', marginTop: 2 }}>
                            ${summary.spent_amount.toFixed(2)} of ${summary.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <span className="text-caption tabular-nums" style={{
                        fontWeight: 600,
                        color: isOver ? 'var(--danger-500)' : 'var(--success-600)',
                      }}>
                        ${Math.abs(summary.remaining_amount).toFixed(2)} {isOver ? 'over' : 'left'}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div style={{
                      width: '100%',
                      height: 6,
                      borderRadius: 'var(--radius-full)',
                      background: 'var(--surface-3)',
                      overflow: 'hidden',
                    }}>
                      <div
                        className="animate-progress"
                        style={{
                          height: '100%',
                          width: `${percentSpent}%`,
                          borderRadius: 'var(--radius-full)',
                          background: barColor,
                          transition: 'width 0.6s var(--ease-out)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ============ CATEGORY MODAL ============ */}
      {isCategoryModalOpen && (
        <div
          className="modal-overlay"
          style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setIsCategoryModalOpen(false); }}
        >
          <div className="modal-content card" style={{ maxWidth: 420, width: '100%', padding: '24px 28px', margin: '0 16px', boxShadow: 'var(--shadow-modal)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, marginBottom: 20, borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 className="text-heading" style={{ color: 'var(--text-primary)' }}>New Category</h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="btn-ghost" style={{ padding: 6, borderRadius: 'var(--radius-sm)' }}>
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-5">
              <div>
                <label className="label" htmlFor="cat-name">Name</label>
                <input required type="text" value={categoryName} onChange={e => setCategoryName(e.target.value)} className="input" id="cat-name" placeholder="e.g. Groceries" />
              </div>
              <div>
                <label className="label" htmlFor="cat-color">Color</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input type="color" value={categoryColor} onChange={e => setCategoryColor(e.target.value)} id="cat-color"
                    style={{ width: 44, height: 38, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', cursor: 'pointer', padding: 2 }}
                  />
                  <span className="text-caption" style={{ color: 'var(--text-tertiary)' }}>{categoryColor}</span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
                <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary" id="create-category-submit">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============ BUDGET MODAL ============ */}
      {isBudgetModalOpen && (
        <div
          className="modal-overlay"
          style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setIsBudgetModalOpen(false); }}
        >
          <div className="modal-content card" style={{ maxWidth: 420, width: '100%', padding: '24px 28px', margin: '0 16px', boxShadow: 'var(--shadow-modal)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, marginBottom: 20, borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 className="text-heading" style={{ color: 'var(--text-primary)' }}>Set Budget — {monthName} {currentYear}</h3>
              <button onClick={() => setIsBudgetModalOpen(false)} className="btn-ghost" style={{ padding: 6, borderRadius: 'var(--radius-sm)' }}>
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <form onSubmit={handleAddBudget} className="space-y-5">
              <div>
                <label className="label" htmlFor="budget-category">Category</label>
                <select required value={budgetCategoryId} onChange={e => setBudgetCategoryId(Number(e.target.value))} className="select" id="budget-category">
                  <option value={0}>Select a category…</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="budget-amount">Monthly limit ($)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm" style={{ color: 'var(--text-tertiary)', fontWeight: 500, pointerEvents: 'none' }}>$</span>
                  <input required type="number" step="0.01" value={budgetAmount} onChange={e => setBudgetAmount(Number(e.target.value))} className="input tabular-nums" style={{ paddingLeft: 28 }} id="budget-amount" placeholder="0.00" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="budget-threshold">Alert threshold (%)</label>
                <input required type="number" min="1" max="100" value={budgetAlertThreshold} onChange={e => setBudgetAlertThreshold(Number(e.target.value))} className="input tabular-nums" id="budget-threshold" />
                <p className="text-caption" style={{ color: 'var(--text-tertiary)', marginTop: 6 }}>
                  You'll be warned when spending reaches {budgetAlertThreshold}% of this budget.
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
                <button type="button" onClick={() => setIsBudgetModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary" id="save-budget-submit">Save Budget</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
