import { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { formatDistanceToNow } from 'date-fns';

const TYPE_ICONS = {
    BUDGET_ALERT: '⚠️', BUDGET_EXCEEDED: '🚨', GOAL_ACHIEVED: '🏆', GOAL_MILESTONE: '🎖️',
    EXPENSE_SPIKE: '📈', MONTHLY_SUMMARY: '📊', INCOME_RECEIVED: '💵', SYSTEM: '🔔', TIP: '💡'
};

const PRIORITY_COLORS = { LOW: 'var(--text-muted)', NORMAL: 'var(--text-secondary)', HIGH: 'var(--warning)', URGENT: 'var(--error)' };

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [markingAll, setMarkingAll] = useState(false);

    const fetch = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/notifications');
            setNotifications(res.data.data || []);
        } catch { toast.error('Failed to load notifications'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetch(); }, []);

    const markRead = async (id) => {
        try {
            await api.patch(`/api/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        } catch { toast.error('Failed to mark as read'); }
    };

    const markAllRead = async () => {
        setMarkingAll(true);
        try {
            await api.patch('/api/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            toast.success('All marked as read');
        } catch { toast.error('Failed'); }
        finally { setMarkingAll(false); }
    };

    const filtered = notifications.filter(n => {
        if (filter === 'UNREAD') return !n.isRead;
        if (filter === 'READ') return n.isRead;
        return true;
    });

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-header-title">Notifications</h1>
                    <p className="page-header-subtitle">
                        {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
                    </p>
                </div>
                {unreadCount > 0 && (
                    <button className="btn btn-ghost" onClick={markAllRead} disabled={markingAll}>
                        <CheckCheck size={16} />
                        {markingAll ? 'Marking...' : 'Mark all read'}
                    </button>
                )}
            </div>

            <div className="tabs mb-6">
                {[['ALL', 'All'], ['UNREAD', `Unread (${unreadCount})`], ['READ', 'Read']].map(([val, label]) => (
                    <button key={val} className={`tab-item ${filter === val ? 'active' : ''}`} onClick={() => setFilter(val)}>{label}</button>
                ))}
            </div>

            {loading ? (
                <div className="card flex flex-col gap-3">
                    {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 72 }} />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">🔔</div>
                        <div className="empty-state-title">No notifications</div>
                        <div className="empty-state-desc">You're all caught up!</div>
                    </div>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    {filtered.map((n, i) => (
                        <div
                            key={n.id}
                            className={`notif-item ${!n.isRead ? 'unread' : ''}`}
                            style={{ padding: '16px 20px', borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none' }}
                        >
                            <div style={{ fontSize: 28, flexShrink: 0, lineHeight: 1 }}>{TYPE_ICONS[n.type] || '🔔'}</div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div className="flex items-center justify-between gap-2">
                                    <div className="font-semibold" style={{ fontSize: 14, color: PRIORITY_COLORS[n.priority] }}>
                                        {n.title}
                                        {!n.isRead && <span className="badge badge-purple ml-2" style={{ fontSize: 10 }}>NEW</span>}
                                    </div>
                                    <span className="text-xs text-muted" style={{ flexShrink: 0 }}>
                                        {n.createdAt ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }) : ''}
                                    </span>
                                </div>
                                <div className="text-sm text-secondary mt-1">{n.message}</div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="badge badge-info text-xs">{n.type?.replace('_', ' ')}</span>
                                    <span className="badge" style={{ background: n.priority === 'URGENT' ? 'var(--error-bg)' : n.priority === 'HIGH' ? 'var(--warning-bg)' : 'var(--bg-glass)', color: PRIORITY_COLORS[n.priority], fontSize: 10 }}>
                                        {n.priority}
                                    </span>
                                </div>
                            </div>
                            {!n.isRead && (
                                <button className="btn-icon" onClick={() => markRead(n.id)} title="Mark as read" style={{ flexShrink: 0 }}>
                                    <Check size={14} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
