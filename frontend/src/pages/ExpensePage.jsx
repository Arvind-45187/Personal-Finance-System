import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Upload, TrendingDown, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const CATEGORIES = ['FOOD', 'TRAVEL', 'RENT', 'BILLS', 'SHOPPING', 'ENTERTAINMENT', 'HEALTHCARE', 'EDUCATION', 'GROCERIES', 'TRANSPORT', 'SUBSCRIPTION', 'PERSONAL_CARE', 'INVESTMENTS', 'SAVINGS', 'EMI', 'CUSTOM'];
const CAT_ICONS = { FOOD: '🍕', TRAVEL: '✈️', RENT: '🏠', BILLS: '📄', SHOPPING: '🛍️', ENTERTAINMENT: '🎬', HEALTHCARE: '🏥', EDUCATION: '📚', GROCERIES: '🛒', TRANSPORT: '🚗', SUBSCRIPTION: '📱', PERSONAL_CARE: '💄', INVESTMENTS: '📈', SAVINGS: '🏦', EMI: '💳', CUSTOM: '🏷️' };
const PAYMENT_METHODS = ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING', 'WALLET', 'CHEQUE'];

const fmt = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const emptyForm = { title: '', amount: '', category: 'FOOD', customCategory: '', expenseDate: new Date().toISOString().split('T')[0], description: '', isRecurring: false, recurringType: '', merchant: '', paymentMethod: 'UPI' };

export default function ExpensePage() {
    const [expenses, setExpenses] = useState([]);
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
    const [uploadingId, setUploadingId] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [listRes, totalRes] = await Promise.all([
                api.get(`/api/expense?page=${page}&size=10`),
                api.get('/api/expense/monthly/total')
            ]);
            setExpenses(listRes.data.data.content || []);
            setTotalPages(listRes.data.data.totalPages || 0);
            setMonthTotal(totalRes.data.data || 0);
        } catch { toast.error('Failed to load expenses'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, [page]);

    const openAdd = () => { setEditItem(null); setForm(emptyForm); setShowModal(true); };
    const openEdit = (item) => {
        setEditItem(item);
        setForm({ title: item.title, amount: item.amount, category: item.category, customCategory: item.customCategory || '', expenseDate: item.expenseDate, description: item.description || '', isRecurring: item.isRecurring, recurringType: item.recurringType || '', merchant: item.merchant || '', paymentMethod: item.paymentMethod || 'UPI' });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.title || !form.amount || !form.expenseDate) { toast.error('Fill required fields'); return; }
        setSaving(true);
        try {
            const payload = {
                ...form,
                amount: parseFloat(form.amount),
                recurringType: form.isRecurring ? (form.recurringType || 'MONTHLY') : null
            };
            if (editItem) { await api.put(`/api/expense/${editItem.id}`, payload); toast.success('Expense updated!'); }
            else { await api.post('/api/expense', payload); toast.success('Expense added!'); }
            setShowModal(false);
            fetchData();
        } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this expense?')) return;
        setDeleting(id);
        try { await api.delete(`/api/expense/${id}`); toast.success('Deleted'); fetchData(); }
        catch { toast.error('Delete failed'); }
        finally { setDeleting(null); }
    };

    const uploadReceipt = async (expenseId, file) => {
        const formData = new FormData();
        formData.append('file', file);
        setUploadingId(expenseId);
        try {
            await api.post(`/api/expense/${expenseId}/receipt`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            toast.success('Receipt uploaded!');
            fetchData();
        } catch { toast.error('Upload failed'); }
        finally { setUploadingId(null); }
    };

    const filtered = expenses.filter(e =>
        (!search || e.title.toLowerCase().includes(search.toLowerCase()) || (e.merchant || '').toLowerCase().includes(search.toLowerCase())) &&
        (!filterCat || e.category === filterCat)
    );

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-header-title">Expense Tracking</h1>
                    <p className="page-header-subtitle">Monitor and categorize all your spending</p>
                </div>
                <button className="btn btn-danger" onClick={openAdd} id="add-expense-btn">
                    <Plus size={18} /> Add Expense
                </button>
            </div>

            <div className="card" style={{ background: 'var(--gradient-orange)', border: 'none', marginBottom: 24 }}>
                <div className="flex items-center justify-between">
                    <div>
                        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginBottom: 4 }}>Total Expenses This Month</p>
                        <p style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 900, color: '#fff' }}>{fmt(monthTotal)}</p>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: 18, borderRadius: 'var(--radius-xl)' }}>
                        <TrendingDown size={32} color="#fff" />
                    </div>
                </div>
            </div>

            <div className="card mb-6">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="search-wrapper flex-1" style={{ minWidth: 200 }}>
                        <Search size={16} className="search-icon" />
                        <input className="search-input" style={{ width: '100%' }} placeholder="Search expenses..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <select className="form-select" style={{ width: 180 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                        <option value="">All Categories</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
                    </select>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterCat(''); }}>
                        <RefreshCw size={14} /> Reset
                    </button>
                </div>
            </div>

            <div className="card">
                {loading ? (
                    <div className="flex flex-col gap-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 60 }} />)}</div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">💸</div>
                        <div className="empty-state-title">No expenses found</div>
                        <div className="empty-state-desc">Start tracking your spending</div>
                        <button className="btn btn-danger mt-4" onClick={openAdd}><Plus size={16} /> Add Expense</button>
                    </div>
                ) : (
                    <>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Expense</th>
                                        <th>Category</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Payment</th>
                                        <th>Receipt</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(item => (
                                        <tr key={item.id}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="cat-icon" style={{ background: 'rgba(255,85,85,0.1)' }}>{CAT_ICONS[item.category] || '💸'}</div>
                                                    <div>
                                                        <div className="font-semibold">{item.title}</div>
                                                        {item.merchant && <div className="text-xs text-muted">{item.merchant}</div>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span className="badge badge-error">{item.category}</span></td>
                                            <td><span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--error)', fontSize: 15 }}>{fmt(item.amount)}</span></td>
                                            <td><span className="text-sm text-secondary">{fmtDate(item.expenseDate)}</span></td>
                                            <td>{item.paymentMethod ? <span className="badge badge-info">{item.paymentMethod}</span> : <span className="text-muted">—</span>}</td>
                                            <td>
                                                <label className="btn-icon" style={{ cursor: 'pointer' }} title="Upload Receipt">
                                                    {uploadingId === item.id ? <div className="spinner" /> : <Upload size={14} />}
                                                    <input type="file" hidden accept="image/*,application/pdf" onChange={e => e.target.files[0] && uploadReceipt(item.id, e.target.files[0])} />
                                                </label>
                                                {item.receiptPath && <span className="badge badge-success ml-2">✓</span>}
                                            </td>
                                            <td>
                                                <div className="flex gap-2">
                                                    <button className="btn-icon" onClick={() => openEdit(item)}><Edit2 size={14} /></button>
                                                    <button className="btn-icon" onClick={() => handleDelete(item.id)} disabled={deleting === item.id}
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

            {showModal && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">{editItem ? '✏️ Edit Expense' : '💸 Add Expense'}</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Title *</label>
                                    <input className="form-input" placeholder="e.g. Grocery Shopping" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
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
                                    <input className="form-input" type="date" value={form.expenseDate} onChange={e => setForm({ ...form, expenseDate: e.target.value })} required />
                                </div>
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Merchant</label>
                                    <input className="form-input" placeholder="Optional merchant name" value={form.merchant} onChange={e => setForm({ ...form, merchant: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Payment Method</label>
                                    <select className="form-select" value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })}>
                                        {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-textarea" rows={2} placeholder="Optional notes..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                            </div>
                            <div className="flex gap-3 justify-end mt-2">
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-danger" disabled={saving}>
                                    {saving ? <div className="spinner" /> : editItem ? '💾 Update' : '➕ Add Expense'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
