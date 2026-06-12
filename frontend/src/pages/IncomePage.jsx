import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, TrendingUp, Calendar, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const CATEGORIES = ['SALARY', 'FREELANCE', 'BUSINESS', 'INVESTMENT', 'RENTAL', 'BONUS', 'GIFT', 'OTHER'];
const CAT_ICONS = { SALARY: '💼', FREELANCE: '💻', BUSINESS: '🏢', INVESTMENT: '📈', RENTAL: '🏠', BONUS: '🎁', GIFT: '🎀', OTHER: '💰' };
const CAT_COLORS = { SALARY: 'var(--success)', FREELANCE: 'var(--primary-light)', BUSINESS: 'var(--accent-orange)', INVESTMENT: 'var(--warning)', RENTAL: 'var(--info)', BONUS: 'var(--accent-pink)', GIFT: '#a855f7', OTHER: 'var(--text-secondary)' };

const fmt = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const emptyForm = { source: '', amount: '', category: 'SALARY', incomeDate: new Date().toISOString().split('T')[0], description: '', isRecurring: false, recurringType: '', taxDeducted: '0' };

export default function IncomePage() {
    const [incomes, setIncomes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [search, setSearch] = useState('');
    const [filterCat, setFilterCat] = useState('');
    const [monthTotal, setMonthTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [listRes, totalRes] = await Promise.all([
                api.get(`/api/income?page=${page}&size=10`),
                api.get('/api/income/monthly/total')
            ]);
            setIncomes(listRes.data.data.content || []);
            setTotalPages(listRes.data.data.totalPages || 0);
            setMonthTotal(totalRes.data.data || 0);
        } catch { toast.error('Failed to load income data'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, [page]);

    const openAdd = () => { setEditItem(null); setForm(emptyForm); setShowModal(true); };
    const openEdit = (item) => {
        setEditItem(item);
        setForm({ source: item.source, amount: item.amount, category: item.category, incomeDate: item.incomeDate, description: item.description || '', isRecurring: item.isRecurring, recurringType: item.recurringType || '', taxDeducted: item.taxDeducted || 0 });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.source || !form.amount || !form.incomeDate) { toast.error('Please fill required fields'); return; }
        setSaving(true);
        try {
            const payload = {
                ...form,
                amount: parseFloat(form.amount),
                taxDeducted: parseFloat(form.taxDeducted) || 0,
                recurringType: form.isRecurring ? (form.recurringType || 'MONTHLY') : null
            };
            if (editItem) { await api.put(`/api/income/${editItem.id}`, payload); toast.success('Income updated!'); }
            else { await api.post('/api/income', payload); toast.success('Income added!'); }
            setShowModal(false);
            fetchData();
        } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this income record?')) return;
        setDeleting(id);
        try { await api.delete(`/api/income/${id}`); toast.success('Deleted'); fetchData(); }
        catch { toast.error('Delete failed'); }
        finally { setDeleting(null); }
    };

    const filtered = incomes.filter(i =>
        (!search || i.source.toLowerCase().includes(search.toLowerCase())) &&
        (!filterCat || i.category === filterCat)
    );

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-header-title">Income Management</h1>
                    <p className="page-header-subtitle">Track all your income sources and earnings</p>
                </div>
                <button className="btn btn-success" onClick={openAdd} id="add-income-btn">
                    <Plus size={18} /> Add Income
                </button>
            </div>

            {/* Summary Card */}
            <div className="card" style={{ background: 'var(--gradient-green)', border: 'none', marginBottom: 24 }}>
                <div className="flex items-center justify-between">
                    <div>
                        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginBottom: 4 }}>Total Income This Month</p>
                        <p style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 900, color: '#fff' }}>{fmt(monthTotal)}</p>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: 18, borderRadius: 'var(--radius-xl)' }}>
                        <TrendingUp size={32} color="#fff" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="card mb-6">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="search-wrapper flex-1" style={{ minWidth: 200 }}>
                        <Search size={16} className="search-icon" />
                        <input className="search-input" style={{ width: '100%' }} placeholder="Search by source..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <select className="form-select" style={{ width: 180 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                        <option value="">All Categories</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterCat(''); }}>
                        <RefreshCw size={14} /> Reset
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="card">
                {loading ? (
                    <div className="flex flex-col gap-3">
                        {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 60 }} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">💵</div>
                        <div className="empty-state-title">No income records found</div>
                        <div className="empty-state-desc">Add your first income source to get started</div>
                        <button className="btn btn-success mt-4" onClick={openAdd}><Plus size={16} /> Add Income</button>
                    </div>
                ) : (
                    <>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Source</th>
                                        <th>Category</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Tax Deducted</th>
                                        <th>Recurring</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(item => (
                                        <tr key={item.id}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="cat-icon" style={{ background: 'rgba(0,212,170,0.1)', fontSize: 20 }}>{CAT_ICONS[item.category] || '💰'}</div>
                                                    <div>
                                                        <div className="font-semibold">{item.source}</div>
                                                        {item.description && <div className="text-xs text-muted truncate" style={{ maxWidth: 160 }}>{item.description}</div>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span className="badge badge-success">{item.category}</span></td>
                                            <td><span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--success)', fontSize: 15 }}>{fmt(item.amount)}</span></td>
                                            <td><span className="text-sm text-secondary">{fmtDate(item.incomeDate)}</span></td>
                                            <td>{item.taxDeducted > 0 ? <span className="text-sm" style={{ color: 'var(--error)' }}>-{fmt(item.taxDeducted)}</span> : <span className="text-muted">—</span>}</td>
                                            <td>{item.isRecurring ? <span className="badge badge-info">🔄 {item.recurringType || 'MONTHLY'}</span> : <span className="text-muted">—</span>}</td>
                                            <td>
                                                <div className="flex gap-2">
                                                    <button className="btn-icon" onClick={() => openEdit(item)} title="Edit"><Edit2 size={14} /></button>
                                                    <button className="btn-icon" onClick={() => handleDelete(item.id)} disabled={deleting === item.id} title="Delete"
                                                        style={{ color: 'var(--error)', borderColor: 'rgba(255,85,85,0.2)' }}>
                                                        {deleting === item.id ? <div className="spinner" style={{ borderTopColor: 'var(--error)' }} /> : <Trash2 size={14} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-3 mt-5">
                                <button className="btn btn-ghost btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
                                <span className="text-sm text-secondary">Page {page + 1} of {totalPages}</span>
                                <button className="btn btn-ghost btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">{editItem ? '✏️ Edit Income' : '💵 Add Income'}</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Source *</label>
                                    <input className="form-input" placeholder="e.g. Company Salary" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Amount (₹) *</label>
                                    <input className="form-input" type="number" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required min="0" step="0.01" />
                                </div>
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Category *</label>
                                    <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Date *</label>
                                    <input className="form-input" type="date" value={form.incomeDate} onChange={e => setForm({ ...form, incomeDate: e.target.value })} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-textarea" rows={2} placeholder="Optional description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Tax Deducted (₹)</label>
                                    <input className="form-input" type="number" placeholder="0.00" value={form.taxDeducted} onChange={e => setForm({ ...form, taxDeducted: e.target.value })} min="0" step="0.01" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Is Recurring?</label>
                                    <select className="form-select" value={form.isRecurring ? 'yes' : 'no'} onChange={e => setForm({ ...form, isRecurring: e.target.value === 'yes' })}>
                                        <option value="no">No</option>
                                        <option value="yes">Yes</option>
                                    </select>
                                </div>
                            </div>
                            {form.isRecurring && (
                                <div className="form-group">
                                    <label className="form-label">Recurring Type</label>
                                    <select className="form-select" value={form.recurringType} onChange={e => setForm({ ...form, recurringType: e.target.value })}>
                                        {['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'].map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            )}
                            <div className="flex gap-3 justify-end mt-2">
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-success" disabled={saving}>
                                    {saving ? <div className="spinner" /> : editItem ? '💾 Update' : '➕ Add Income'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
