import { useEffect, useState } from 'react';
import {
    AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
    TrendingUp, TrendingDown, Wallet, Target, Lightbulb,
    ArrowUpRight, ArrowDownRight, Sparkles, Trophy, AlertCircle, TrendingUp as Workflow
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import SankeyChart from '../components/SankeyChart';

const COLORS = ['#6c63ff', '#00d4aa', '#ff7b54', '#ffd93d', '#4fc3f7', '#ff4dac', '#a855f7', '#10b981'];

const fmt = (v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-lg)', padding: '12px 16px', fontSize: 13 }}>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }}>
                    {p.name}: {fmt(p.value)}
                </p>
            ))}
        </div>
    );
};

export default function Dashboard() {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/api/dashboard').then(r => setData(r.data.data)).catch(() => { }).finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div>
            <div className="stats-grid">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120 }} />)}
            </div>
        </div>
    );

    const pieData = data?.expenseByCategory
        ? Object.entries(data.expenseByCategory).map(([name, value]) => ({ name, value }))
        : [];

    const trendData = data?.monthlyTrend || [];

    const savingRate = data?.savingsPercentage?.toFixed(1) || 0;
    const isPositive = (data?.netSavingsThisMonth || 0) >= 0;

    return (
        <div className="animate-fade-in">
            {/* Welcome Banner */}
            <div className="card" style={{ background: 'var(--gradient-primary)', border: 'none', marginBottom: 32, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', right: -20, top: -20, fontSize: 120, opacity: 0.1 }}>💰</div>
                <div className="flex items-center justify-between">
                    <div>
                        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 6 }}>
                            Good day, {user?.firstName || user?.username}! 👋
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
                            Here's your financial overview for this month
                        </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>Savings Rate</div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 900, color: '#fff' }}>{savingRate}%</div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card green">
                    <div className="flex items-center justify-between mb-4">
                        <div style={{ background: 'var(--success-bg)', padding: '10px', borderRadius: 'var(--radius-md)', color: 'var(--success)' }}>
                            <TrendingUp size={20} />
                        </div>
                        <span className="badge badge-success">Income</span>
                    </div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{fmt(data?.totalIncomeThisMonth)}</div>
                    <div className="stat-label">Total Income This Month</div>
                    <div className="stat-change positive"><ArrowUpRight size={12} /> YTD: {fmt(data?.totalIncomeYTD)}</div>
                </div>

                <div className="stat-card orange">
                    <div className="flex items-center justify-between mb-4">
                        <div style={{ background: 'rgba(255,123,84,0.1)', padding: '10px', borderRadius: 'var(--radius-md)', color: 'var(--accent-orange)' }}>
                            <TrendingDown size={20} />
                        </div>
                        <span className="badge badge-error">Expense</span>
                    </div>
                    <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>{fmt(data?.totalExpenseThisMonth)}</div>
                    <div className="stat-label">Total Expenses This Month</div>
                    <div className="stat-change negative"><ArrowDownRight size={12} /> YTD: {fmt(data?.totalExpenseYTD)}</div>
                </div>

                <div className={`stat-card ${isPositive ? '' : 'orange'}`} style={{ '--card-gradient': isPositive ? 'var(--gradient-primary)' : 'var(--gradient-orange)' }}>
                    <div className="flex items-center justify-between mb-4">
                        <div style={{ background: 'rgba(108,99,255,0.1)', padding: '10px', borderRadius: 'var(--radius-md)', color: 'var(--primary-light)' }}>
                            <Wallet size={20} />
                        </div>
                        <span className={`badge ${isPositive ? 'badge-success' : 'badge-error'}`}>{isPositive ? 'Savings' : 'Deficit'}</span>
                    </div>
                    <div className="stat-value" style={{ color: isPositive ? 'var(--primary-light)' : 'var(--error)' }}>
                        {fmt(Math.abs(data?.netSavingsThisMonth || 0))}
                    </div>
                    <div className="stat-label">Net Savings This Month</div>
                    <div className="stat-change positive"><ArrowUpRight size={12} /> Rate: {savingRate}%</div>
                </div>

                <div className="stat-card gold">
                    <div className="flex items-center justify-between mb-4">
                        <div style={{ background: 'var(--warning-bg)', padding: '10px', borderRadius: 'var(--radius-md)', color: 'var(--warning)' }}>
                            <Target size={20} />
                        </div>
                        <span className="badge badge-warning">Goals</span>
                    </div>
                    <div className="stat-value" style={{ color: 'var(--warning)' }}>{data?.achievedGoals || 0}/{data?.totalGoals || 0}</div>
                    <div className="stat-label">Goals Achieved</div>
                    <div className="stat-change positive"><Trophy size={12} /> {data?.inProgressGoals || 0} in progress</div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="charts-grid">
                {/* Area Chart */}
                <div className="card">
                    <div className="flex items-center justify-between mb-6">
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Income vs Expenses</h3>
                        <span className="badge badge-purple">Last 6 Months</span>
                    </div>
                    <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ff7b54" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ff7b54" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                                tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                            <Area type="monotone" dataKey="income" name="Income" stroke="#00d4aa" fill="url(#colorIncome)" strokeWidth={2.5} dot={false} />
                            <Area type="monotone" dataKey="expense" name="Expense" stroke="#ff7b54" fill="url(#colorExpense)" strokeWidth={2.5} dot={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie Chart */}
                <div className="card">
                    <div className="flex items-center justify-between mb-6">
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Expense Breakdown</h3>
                        <span className="badge badge-info">This Month</span>
                    </div>
                    {pieData.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={180}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                                        dataKey="value" stroke="none">
                                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 140, overflowY: 'auto' }}>
                                {pieData.map((d, i) => (
                                    <div key={i} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                                            <span className="text-sm text-secondary">{d.name}</span>
                                        </div>
                                        <span className="text-sm font-semibold">{fmt(d.value)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="empty-state" style={{ padding: '40px 16px' }}>
                            <div className="empty-state-icon">📊</div>
                            <div className="empty-state-title">No expense data</div>
                            <div className="empty-state-desc">Add expenses to see breakdown</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sankey Flow Row */}
            <div className="card mb-8">
                <div className="flex items-center gap-3 mb-6">
                    <div style={{ background: 'var(--success-bg)', padding: 10, borderRadius: 'var(--radius-md)', color: 'var(--success)' }}>
                        <Workflow size={20} />
                    </div>
                    <div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Money Flow Visualization</h3>
                        <p className="text-sm text-muted">A clear view of how your income moves into expenses and savings.</p>
                    </div>
                </div>
                <div style={{ height: 350, background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)' }}>
                    <SankeyChart incomeData={data?.incomeByCategory} expenseData={data?.expenseByCategory} />
                </div>
            </div>

            {/* Insights & Tips */}
            <div className="insights-grid">
                <div className="card">
                    <div className="flex items-center gap-3 mb-5">
                        <div style={{ background: 'rgba(108,99,255,0.1)', padding: 10, borderRadius: 'var(--radius-md)', color: 'var(--primary-light)' }}>
                            <Sparkles size={20} />
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>AI Insights</h3>
                    </div>
                    <div className="flex flex-col gap-3">
                        {(data?.insights || ['Keep tracking your expenses to get personalized insights!']).map((insight, i) => (
                            <div key={i} className="insight-item">
                                <span style={{ fontSize: 20, flexShrink: 0 }}>{insight.slice(0, 2)}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>{insight.slice(2).trim()}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center gap-3 mb-5">
                        <div style={{ background: 'var(--warning-bg)', padding: 10, borderRadius: 'var(--radius-md)', color: 'var(--warning)' }}>
                            <Lightbulb size={20} />
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Smart Tips</h3>
                    </div>
                    <div className="flex flex-col gap-3">
                        {(data?.tips || []).slice(0, 4).map((tip, i) => (
                            <div key={i} className="insight-item">
                                <span style={{ fontSize: 20, flexShrink: 0 }}>{tip.slice(0, 2)}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>{tip.slice(2).trim()}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
