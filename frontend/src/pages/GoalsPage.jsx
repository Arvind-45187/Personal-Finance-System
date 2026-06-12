import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Target, Trophy, Clock, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const GOAL_TYPES = ['BUY_CAR', 'BUY_HOUSE', 'EMERGENCY_FUND', 'VACATION', 'INVESTMENT', 'EDUCATION', 'RETIREMENT', 'WEDDING', 'GADGET', 'DEBT_PAYMENT', 'CUSTOM'];
const GOAL_ICONS = { BUY_CAR: '🚗', BUY_HOUSE: '🏠', EMERGENCY_FUND: '🛡️', VACATION: '✈️', INVESTMENT: '📈', EDUCATION: '📚', RETIREMENT: '👴', WEDDING: '💍', GADGET: '📱', DEBT_PAYMENT: '💳', CUSTOM: '🎯' };
const COLORS = ['#6c63ff', '#00d4aa', '#ff7b54', '#ffd93d', '#4fc3f7', '#ff4dac', '#a855f7', '#10b981'];
const fmt = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);
const emptyForm = { title: '', description: '', goalType: 'CUSTOM', targetAmount: '', currentAmount: '0', targetDate: '', priority: 'MEDIUM', iconEmoji: '🎯', colorCode: '#6c63ff' };

export default function GoalsPage() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showContrib, setShowContrib] = useState(null);
    const [editItem, setEditItem] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [contribution, setContribution] = useState('');
    const [contributing, setContributing] = useState(false);
    const [filter, setFilter] = useState('ALL');

    const fetchGoals = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/goals/all');
            setGoals(res.data.data || []);
        } catch { toast.error('Failed to load goals'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchGoals(); }, []);

    const openAdd = () => { setEditItem(null); setForm(emptyForm); setShowModal(true); };
    const openEdit = (g) => {
        setEditItem(g);
        setForm({ title: g.title, description: g.description || '', goalType: g.goalType || 'CUSTOM', targetAmount: g.targetAmount, currentAmount: g.currentAmount || 0, targetDate: g.targetDate || '', priority: g.priority || 'MEDIUM', iconEmoji: g.iconEmoji || '🎯', colorCode: g.colorCode || '#6c63ff' });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.title || !form.targetAmount) { toast.error('Fill required fields'); return; }
        setSaving(true);
        try {
            const payload = { ...form, targetAmount: parseFloat(form.targetAmount), currentAmount: parseFloat(form.currentAmount) || 0 };
            if (editItem) { await api.put(`/api/goals/${editItem.id}`, payload); toast.success('Goal updated!'); }
            else { await api.post('/api/goals', payload); toast.success('Goal created! 🎯'); }
            setShowModal(false); fetchGoals();
        } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this goal?')) return;
        try { await api.delete(`/api/goals/${id}`); toast.success('Goal deleted'); fetchGoals(); }
        catch { toast.error('Delete failed'); }
    };

    const handleContribute = async () => {
        const amount = parseFloat(contribution);
        if (!amount || amount <= 0) { toast.error('Enter a valid amount'); return; }
        setContributing(true);
        try {
            await api.post(`/api/goals/${showContrib}/contribute?amount=${amount}`);
            toast.success('Contribution added! 🎉');
            setShowContrib(null); setContribution('');
            fetchGoals();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setContributing(false); }
    };

    const filtered = goals.filter(g => filter === 'ALL' || g.status === filter);
    const achieved = goals.filter(g => g.status === 'ACHIEVED').length;
    const inProgress = goals.filter(g => g.status === 'IN_PROGRESS').length;
    const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
    const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0);

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-header-title">Financial Goals</h1>
                    <p className="page-header-subtitle">Set goals, track progress, achieve dreams</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd} id="add-goal-btn">
                    <Plus size={18} /> New Goal
                </button>
            </div>

            {/* Stats */}
            <div className="stats-grid mb-6">
                <div className="stat-card">
                    <div style={{ fontSize: 28, marginBottom: 8 }}>🎯</div>
                    <div className="stat-value text-primary-color">{goals.length}</div>
                    <div className="stat-label">Total Goals</div>
                </div>
                <div className="stat-card green">
                    <div style={{ fontSize: 28, marginBottom: 8 }}>🏆</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{achieved}</div>
                    <div className="stat-label">Achieved</div>
                </div>
                <div className="stat-card">
                    <div style={{ fontSize: 28, marginBottom: 8 }}>⏳</div>
                    <div className="stat-value" style={{ color: 'var(--warning)' }}>{inProgress}</div>
                    <div className="stat-label">In Progress</div>
                </div>
                <div className="stat-card gold">
                    <div style={{ fontSize: 28, marginBottom: 8 }}>💰</div>
                    <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>{fmt(totalSaved)}</div>
                    <div className="stat-label">Total Saved of {fmt(totalTarget)}</div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="tabs mb-6">
                {['ALL', 'IN_PROGRESS', 'ACHIEVED', 'NOT_STARTED'].map(f => (
                    <button key={f} className={`tab-item ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                        {f === 'ALL' ? '📋 All' : f === 'IN_PROGRESS' ? '⏳ In Progress' : f === 'ACHIEVED' ? '🏆 Achieved' : '🔜 Not Started'}
                    </button>
                ))}
            </div>

            {/* Goals Grid */}
            {loading ? (
                <div className="grid-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 220 }} />)}</div>
            ) : filtered.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">🎯</div>
                        <div className="empty-state-title">No goals found</div>
                        <div className="empty-state-desc">Create your first financial goal to start tracking</div>
                        <button className="btn btn-primary mt-4" onClick={openAdd}><Plus size={16} /> Create Goal</button>
                    </div>
                </div>
            ) : (
                <div className="grid-3">
                    {filtered.map(g => {
                        const pct = Math.min(100, g.currentAmount > 0 && g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0);
                        const isAchieved = g.status === 'ACHIEVED';
                        const color = g.colorCode || '#6c63ff';
                        const daysLeft = g.targetDate ? Math.max(0, Math.ceil((new Date(g.targetDate) - new Date()) / (1000 * 60 * 60 * 24))) : null;

                        return (
                            <div key={g.id} className="goal-card" style={{ borderTop: `3px solid ${color}` }}>
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="cat-icon" style={{ background: `${color}20`, fontSize: 24 }}>{g.iconEmoji || GOAL_ICONS[g.goalType] || '🎯'}</div>
                                        <div>
                                            <div className="font-semibold" style={{ fontSize: 15 }}>{g.title}</div>
                                            <div className="text-xs text-muted">{g.goalType?.replace('_', ' ')}</div>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <button className="btn-icon" onClick={() => openEdit(g)} style={{ width: 28, height: 28 }}><Edit2 size={12} /></button>
                                        <button className="btn-icon" onClick={() => handleDelete(g.id)} style={{ width: 28, height: 28, color: 'var(--error)' }}><Trash2 size={12} /></button>
                                    </div>
                                </div>

                                <div className="flex justify-between mb-1">
                                    <span className="text-xs text-secondary">Saved</span>
                                    <span className="text-xs font-semibold" style={{ color }}>{fmt(g.currentAmount)}</span>
                                </div>
                                <div className="flex justify-between mb-3">
                                    <span className="text-xs text-secondary">Target</span>
                                    <span className="text-xs font-bold">{fmt(g.targetAmount)}</span>
                                </div>

                                <div className="progress-bar-container mb-2" style={{ height: 10 }}>
                                    <div className="progress-bar-fill" style={{ width: `${pct}%`, background: isAchieved ? 'var(--gradient-green)' : `linear-gradient(90deg, ${color}, ${color}88)` }} />
                                </div>

                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-bold" style={{ color }}>{pct.toFixed(1)}% complete</span>
                                    {daysLeft !== null && (
                                        <span className="badge" style={{ background: `${color}20`, color }}>
                                            <Clock size={10} /> {daysLeft > 0 ? `${daysLeft} days left` : 'Due today'}
                                        </span>
                                    )}
                                </div>

                                {isAchieved ? (
                                    <div className="badge badge-success w-full" style={{ justifyContent: 'center', padding: '8px' }}>
                                        🏆 Goal Achieved!
                                    </div>
                                ) : (
                                    <button className="btn btn-ghost btn-sm w-full" onClick={() => { setShowContrib(g.id); setContribution(''); }}>
                                        <PlusCircle size={14} /> Add Contribution
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Contribution Modal */}
            {showContrib && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowContrib(null); }}>
                    <div className="modal" style={{ maxWidth: 380 }}>
                        <div className="modal-header">
                            <h2 className="modal-title">💰 Add Contribution</h2>
                            <button className="btn-icon" onClick={() => setShowContrib(null)}>✕</button>
                        </div>
                        <div className="form-group mb-5">
                            <label className="form-label">Contribution Amount (₹)</label>
                            <input className="form-input" type="number" placeholder="Enter amount" value={contribution} onChange={e => setContribution(e.target.value)} min="1" step="0.01" autoFocus />
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button className="btn btn-ghost" onClick={() => setShowContrib(null)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleContribute} disabled={contributing}>
                                {contributing ? <div className="spinner" /> : '➕ Add Contribution'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create/Edit Goal Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">{editItem ? '✏️ Edit Goal' : '🎯 Create Goal'}</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div className="form-group">
                                <label className="form-label">Goal Title *</label>
                                <input className="form-input" placeholder="e.g. Buy New Car" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Goal Type</label>
                                    <select className="form-select" value={form.goalType} onChange={e => setForm({ ...form, goalType: e.target.value, iconEmoji: GOAL_ICONS[e.target.value] || '🎯' })}>
                                        {GOAL_TYPES.map(t => <option key={t} value={t}>{GOAL_ICONS[t]} {t.replace('_', ' ')}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Priority</label>
                                    <select className="form-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                                        {['LOW', 'MEDIUM', 'HIGH'].map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Target Amount (₹) *</label>
                                    <input className="form-input" type="number" placeholder="e.g. 500000" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} required min="1" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Already Saved (₹)</label>
                                    <input className="form-input" type="number" placeholder="0.00" value={form.currentAmount} onChange={e => setForm({ ...form, currentAmount: e.target.value })} min="0" />
                                </div>
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Target Date</label>
                                    <input className="form-input" type="date" value={form.targetDate} onChange={e => setForm({ ...form, targetDate: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Color</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {COLORS.map(c => (
                                            <button key={c} type="button" onClick={() => setForm({ ...form, colorCode: c })}
                                                style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: form.colorCode === c ? '3px solid #fff' : '2px solid transparent', cursor: 'pointer' }} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-textarea" rows={2} placeholder="Optional description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                            </div>
                            <div className="flex gap-3 justify-end mt-2">
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving ? <div className="spinner" /> : editItem ? '💾 Update' : '🎯 Create Goal'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
