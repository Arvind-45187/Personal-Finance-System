import { useState, useEffect } from 'react';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { FileText, Download, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const COLORS = ['#6c63ff', '#00d4aa', '#ff7b54', '#ffd93d', '#4fc3f7', '#ff4dac', '#a855f7', '#10b981'];
const fmt = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-lg)', padding: '12px 16px', fontSize: 13 }}>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>{label}</p>
            {payload.map((p, i) => <p key={i} style={{ color: p.color }}>{p.name}: {fmt(p.value)}</p>)}
        </div>
    );
};

export default function ReportsPage() {
    const [year, setYear] = useState(new Date().getFullYear());
    const [incomeTrend, setIncomeTrend] = useState([]);
    const [expenseTrend, setExpenseTrend] = useState([]);
    const [incomeByCategory, setIncomeByCategory] = useState([]);
    const [expenseByCategory, setExpenseByCategory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('overview');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [incTrend, expTrend, incCat, expCat] = await Promise.all([
                api.get(`/api/income/trend?year=${year}`),
                api.get(`/api/expense/trend?year=${year}`),
                api.get(`/api/income/category-breakdown`),
                api.get(`/api/expense/category-breakdown`)
            ]);

            // Combine income and expense trends into monthly data
            const incMap = incTrend.data.data || {};
            const expMap = expTrend.data.data || {};
            const combined = MONTHS.map((m, i) => ({
                month: m,
                income: incMap[m] || incMap[i + 1] || 0,
                expense: expMap[m] || expMap[i + 1] || 0,
                savings: (incMap[m] || incMap[i + 1] || 0) - (expMap[m] || expMap[i + 1] || 0)
            }));

            setIncomeTrend(combined);
            setExpenseTrend(combined);
            setIncomeByCategory(Object.entries(incCat.data.data || {}).map(([name, value]) => ({ name, value })));
            setExpenseByCategory(Object.entries(expCat.data.data || {}).map(([name, value]) => ({ name, value })));
        } catch { toast.error('Failed to load report data'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, [year]);

    const totalAnnualIncome = incomeTrend.reduce((s, d) => s + d.income, 0);
    const totalAnnualExpense = incomeTrend.reduce((s, d) => s + d.expense, 0);
    const totalAnnualSavings = totalAnnualIncome - totalAnnualExpense;

    const exportPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text(`PFMS Financial Report - ${year}`, 14, 20);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 28);

        // Summary table
        autoTable(doc, {
            startY: 36,
            head: [['Summary', 'Amount']],
            body: [
                ['Total Annual Income', fmt(totalAnnualIncome)],
                ['Total Annual Expenses', fmt(totalAnnualExpense)],
                ['Net Annual Savings', fmt(totalAnnualSavings)],
                ['Savings Rate', `${totalAnnualIncome > 0 ? ((totalAnnualSavings / totalAnnualIncome) * 100).toFixed(1) : 0}%`]
            ],
            theme: 'striped',
            headStyles: { fillColor: [108, 99, 255] },
        });

        // Monthly data
        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 10,
            head: [['Month', 'Income', 'Expenses', 'Savings']],
            body: incomeTrend.map(d => [d.month, fmt(d.income), fmt(d.expense), fmt(d.savings)]),
            theme: 'striped',
            headStyles: { fillColor: [0, 212, 170] },
        });

        doc.save(`PFMS_Report_${year}.pdf`);
        toast.success('PDF report downloaded!');
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-header-title">Reports & Analytics</h1>
                    <p className="page-header-subtitle">Deep insights into your financial patterns</p>
                </div>
                <div className="flex gap-3">
                    <select className="form-select" style={{ width: 100 }} value={year} onChange={e => setYear(parseInt(e.target.value))}>
                        {[2022, 2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                    <button className="btn btn-primary" onClick={exportPDF}>
                        <Download size={16} /> Export PDF
                    </button>
                </div>
            </div>

            {/* Annual Summary */}
            <div className="stats-grid mb-8">
                <div className="stat-card green">
                    <div style={{ fontSize: 24, marginBottom: 8 }}>💵</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{fmt(totalAnnualIncome)}</div>
                    <div className="stat-label">Annual Income {year}</div>
                </div>
                <div className="stat-card orange">
                    <div style={{ fontSize: 24, marginBottom: 8 }}>💸</div>
                    <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>{fmt(totalAnnualExpense)}</div>
                    <div className="stat-label">Annual Expenses {year}</div>
                </div>
                <div className="stat-card">
                    <div style={{ fontSize: 24, marginBottom: 8 }}>🏦</div>
                    <div className="stat-value" style={{ color: totalAnnualSavings >= 0 ? 'var(--primary-light)' : 'var(--error)' }}>
                        {fmt(Math.abs(totalAnnualSavings))}
                    </div>
                    <div className="stat-label">{totalAnnualSavings >= 0 ? 'Net Savings' : 'Net Deficit'}</div>
                </div>
                <div className="stat-card gold">
                    <div style={{ fontSize: 24, marginBottom: 8 }}>📊</div>
                    <div className="stat-value" style={{ color: 'var(--warning)' }}>
                        {totalAnnualIncome > 0 ? `${((totalAnnualSavings / totalAnnualIncome) * 100).toFixed(1)}%` : '0%'}
                    </div>
                    <div className="stat-label">Annual Savings Rate</div>
                </div>
            </div>

            <div className="tabs mb-6">
                {[['overview', '📊 Overview'], ['income', '💵 Income'], ['expense', '💸 Expense']].map(([key, label]) => (
                    <button key={key} className={`tab-item ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
                ))}
            </div>

            {tab === 'overview' && (
                <div className="flex flex-col gap-6">
                    <div className="card">
                        <h3 className="mb-5" style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Monthly Financial Overview {year}</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={incomeTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                                <Bar dataKey="income" name="Income" fill="#00d4aa" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="expense" name="Expense" fill="#ff7b54" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="savings" name="Savings" fill="#6c63ff" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="charts-grid">
                        <div className="card">
                            <h3 className="mb-5" style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Income by Category</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={incomeByCategory} cx="50%" cy="50%" outerRadius={100} dataKey="value" stroke="none">
                                        {incomeByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip formatter={v => fmt(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                                    <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="card">
                            <h3 className="mb-5" style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Expense by Category</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={expenseByCategory} cx="50%" cy="50%" outerRadius={100} dataKey="value" stroke="none">
                                        {expenseByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip formatter={v => fmt(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                                    <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {(tab === 'income' || tab === 'expense') && (
                <div className="card">
                    <h3 className="mb-5" style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>
                        {tab === 'income' ? '💵 Monthly Income Trend' : '💸 Monthly Expense Trend'} — {year}
                    </h3>
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart data={incomeTrend}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="monotone" dataKey={tab} name={tab === 'income' ? 'Income' : 'Expense'}
                                stroke={tab === 'income' ? '#00d4aa' : '#ff7b54'} strokeWidth={3}
                                dot={{ fill: tab === 'income' ? '#00d4aa' : '#ff7b54', strokeWidth: 0, r: 5 }}
                                activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>

                    {/* Monthly table */}
                    <div className="table-container mt-6">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th>{tab === 'income' ? 'Income' : 'Expense'}</th>
                                    <th>vs Previous Month</th>
                                </tr>
                            </thead>
                            <tbody>
                                {incomeTrend.map((d, i) => {
                                    const current = d[tab];
                                    const prev = i > 0 ? incomeTrend[i - 1][tab] : 0;
                                    const change = prev > 0 ? ((current - prev) / prev * 100).toFixed(1) : null;
                                    return (
                                        <tr key={d.month}>
                                            <td className="font-semibold">{d.month}</td>
                                            <td style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: tab === 'income' ? 'var(--success)' : 'var(--error)', fontSize: 15 }}>
                                                {fmt(current)}
                                            </td>
                                            <td>
                                                {change !== null ? (
                                                    <span className={`stat-change ${parseFloat(change) >= 0 ? (tab === 'income' ? 'positive' : 'negative') : (tab === 'income' ? 'negative' : 'positive')}`}>
                                                        {parseFloat(change) >= 0 ? '↑' : '↓'} {Math.abs(parseFloat(change))}%
                                                    </span>
                                                ) : <span className="text-muted">—</span>}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
