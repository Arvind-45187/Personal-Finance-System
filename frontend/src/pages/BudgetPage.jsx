import { useState, useEffect } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle, Wallet, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const CATEGORIES = ['FOOD', 'TRAVEL', 'RENT', 'BILLS', 'SHOPPING', 'ENTERTAINMENT', 'HEALTHCARE', 'EDUCATION', 'GROCERIES', 'TRANSPORT', 'SUBSCRIPTION', 'PERSONAL_CARE', 'INVESTMENTS', 'SAVINGS', 'EMI'];
const CAT_ICONS = { FOOD: '🍕', TRAVEL: '✈️', RENT: '🏠', BILLS: '📄', SHOPPING: '🛍️', ENTERTAINMENT: '🎬', HEALTHCARE: '🏥', EDUCATION: '📚', GROCERIES: '🛒', TRANSPORT: '🚗', SUBSCRIPTION: '📱', PERSONAL_CARE: '💄', INVESTMENTS: '📈', SAVINGS: '🏦', EMI: '💳' };
const fmt = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

const now = new Date();
const emptyForm = { budgetMonth: now.getMonth() + 1, budgetYear: now.getFullYear(), category: '', budgetLimit: '', alertThreshold: 80, isOverallBudget: false, notes: '' };

export default function BudgetPage() {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());

    const fetchBudgets = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/api/budget/status?month=${month}&year=${year}`);
            setBudgets(res.data.data || []);
        } catch { toast.error('Failed to load budgets'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchBudgets(); }, [month, year]);

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.budgetLimit) { toast.error('Budget limit is required'); return; }
        setSaving(true);
        try {
            const payload = {
                ...form,
                budgetLimit: parseFloat(form.budgetLimit),
                alertThreshold: parseFloat(form.alertThreshold),
                category: form.isOverallBudget ? null : form.category || null
            };
            await api.post('/api/budget/set', payload);
            toast.success('Budget set successfully!');
            setShowModal(false);
            fetchBudgets();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed to set budget'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this budget?')) return;
        try { await api.delete(`/api/budget/${id}`); toast.success('Budget deleted'); fetchBudgets(); }
        catch { toast.error('Delete failed'); }
    };

    const totalBudget = budgets.reduce((s, b) => b.isOverallBudget ? s : s + (b.budgetLimit || 0), 0);
    const totalSpent = budgets.filter(b => !b.isOverallBudget).reduce((s, b) => s + (b.amountSpent || 0), 0);
    const overBudgetCount = budgets.filter(b => b.isOverBudget).length;

    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-header-title">Budget Planning</h1>
                    <p className="page-header-subtitle">Set and track spending limits by category</p>
                </div>
                <div className="flex gap-3">
                    <select className="form-select" style={{ width: 120 }} value={month} onChange={e => setMonth(parseInt(e.target.value))}>
                        {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                    </select>
                    <input className="form-input" type="number" style={{ width: 90 }} value={year} onChange={e => setYear(parseInt(e.target.value))} min={2020} max={2030} />
                    <button className="btn btn-primary" onClick={() => setShowModal(true)} id="add-budget-btn">
                        <Plus size={18} /> Set Budget
                    </button>
                </div>
            </div>

            {/* Summary */}
            <div className="stats-grid mb-6" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                <div className="stat-card">
                    <div className="flex items-center gap-3 mb-3">
                        <div style={{ background: 'rgba(108,99,255,0.1)', padding: 10, borderRadius: 'var(--radius-md)', color: 'var(--primary-light)' }}><Wallet size={20} /></div>
                        <span className="text-secondary text-sm">Total Budget</span>
                    </div>
                    <div className="stat-value text-primary-color">{fmt(totalBudget)}</div>
                </div>
                <div className="stat-card green">
                    <div className="flex items-center gap-3 mb-3">
                        <div style={{ background: 'var(--success-bg)', padding: 10, borderRadius: 'var(--radius-md)', color: 'var(--success)' }}><TrendingDown size={20} /></div>
                        <span className="text-secondary text-sm">Total Spent</span>
                    </div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{fmt(totalSpent)}</div>
                </div>
                <div className={`stat-card ${overBudgetCount > 0 ? 'orange' : ''}`}>
                    <div className="flex items-center gap-3 mb-3">
                        <div style={{ background: overBudgetCount > 0 ? 'var(--error-bg)' : 'var(--success-bg)', padding: 10, borderRadius: 'var(--radius-md)', color: overBudgetCount > 0 ? 'var(--error)' : 'var(--success)' }}>
                            {overBudgetCount > 0 ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                        </div>
                        <span className="text-secondary text-sm">Over Budget</span>
                    </div>
                    <div className="stat-value" style={{ color: overBudgetCount > 0 ? 'var(--error)' : 'var(--success)' }}>
                        {overBudgetCount > 0 ? `${overBudgetCount} categories` : 'All clear! ✅'}
                    </div>
                </div>
            </div>

            {/* Budget Cards */}
            {loading ? (
                <div className="grid-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 180 }} />)}</div>
            ) : budgets.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">💰</div>
                        <div className="empty-state-title">No budgets set</div>
                        <div className="empty-state-desc">Set budget limits to control your spending</div>
                        <button className="btn btn-primary mt-4" onClick={() => setShowModal(true)}><Plus size={16} /> Set Budget</button>
                    </div>
                </div>
            ) : (
                <div className="grid-3">
                    {budgets.map(b => {
                        const pct = Math.min(100, b.usedPercentage || 0);
                        const isOver = b.isOverBudget;
                        const isNear = b.isNearLimit;
                        const color = isOver ? 'var(--error)' : isNear ? 'var(--warning)' : 'var(--success)';
                        const fillClass = isOver ? 'red' : isNear ? 'orange' : 'green';

                        return (
                            <div key={b.id} className="card" style={{ position: 'relative' }}>
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="cat-icon" style={{ background: `${isOver ? 'var(--error-bg)' : 'var(--success-bg)'}`, fontSize: 22 }}>
                                            {b.isOverallBudget ? '📊' : CAT_ICONS[b.category] || '💰'}
                                        </div>
                                        <div>
                                            <div className="font-semibold">{b.isOverallBudget ? 'Overall Budget' : b.category}</div>
                                            <div className="text-xs text-muted">Monthly Limit</div>
                                        </div>
                                    </div>
                                    <button className="btn-icon" onClick={() => handleDelete(b.id)} style={{ color: 'var(--error)' }}><Trash2 size={14} /></button>
                                </div>

                                {/* Status badge */}
                                {isOver && <span className="badge badge-error mb-3">🚨 Over Budget</span>}
                                {isNear && !isOver && <span className="badge badge-warning mb-3">⚠️ Near Limit</span>}
                                {!isOver && !isNear && <span className="badge badge-success mb-3">✅ On Track</span>}

                                {/* Amount info */}
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm text-secondary">Spent</span>
                                    <span className="font-bold" style={{ color }}>{fmt(b.amountSpent)}</span>
                                </div>
                                <div className="flex justify-between mb-3">
                                    <span className="text-sm text-secondary">Budget</span>
                                    <span className="font-semibold">{fmt(b.budgetLimit)}</span>
                                </div>

                                {/* Progress bar */}
                                <div className="progress-bar-container" style={{ height: 10, marginBottom: 8 }}>
                                    <div className={`progress-bar-fill ${fillClass}`} style={{ width: `${pct}%` }} />
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-xs" style={{ color }}>{pct.toFixed(0)}% used</span>
                                    <span className="text-xs text-secondary">
                                        {isOver ? `Over by ${fmt(b.amountSpent - b.budgetLimit)}` : `Left: ${fmt(b.remaining)}`}
                                    </span>
                                </div>

                                {b.notes && <div className="text-xs text-muted mt-3 p-2" style={{ background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)' }}>{b.notes}</div>}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">💰 Set Budget</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Month</label>
                                    <select className="form-select" value={form.budgetMonth} onChange={e => setForm({ ...form, budgetMonth: parseInt(e.target.value) })}>
                                        {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Year</label>
                                    <input className="form-input" type="number" value={form.budgetYear} onChange={e => setForm({ ...form, budgetYear: parseInt(e.target.value) })} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Budget Type</label>
                                <div className="flex gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="budgetType" value="category" checked={!form.isOverallBudget}
                                            onChange={() => setForm({ ...form, isOverallBudget: false })} />
                                        Category Budget
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="budgetType" value="overall" checked={form.isOverallBudget}
                                            onChange={() => setForm({ ...form, isOverallBudget: true, category: '' })} />
                                        Overall Budget
                                    </label>
                                </div>
                            </div>

                            {!form.isOverallBudget && (
                                <div className="form-group">
                                    <label className="form-label">Category *</label>
                                    <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
                                        <option value="">Select Category</option>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
                                    </select>
                                </div>
                            )}

                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Budget Limit (₹) *</label>
                                    <input className="form-input" type="number" placeholder="e.g. 10000" value={form.budgetLimit} onChange={e => setForm({ ...form, budgetLimit: e.target.value })} required min="1" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Alert at (%)</label>
                                    <input className="form-input" type="number" value={form.alertThreshold} onChange={e => setForm({ ...form, alertThreshold: e.target.value })} min={1} max={100} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Notes</label>
                                <textarea className="form-textarea" rows={2} placeholder="Optional notes..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                            </div>

                            <div className="flex gap-3 justify-end mt-2">
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving ? <div className="spinner" /> : '💾 Set Budget'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
