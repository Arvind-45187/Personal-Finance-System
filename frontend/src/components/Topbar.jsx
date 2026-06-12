import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Sun, Moon, Menu, Search, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const pageNames = {
    '/': 'Dashboard',
    '/income': 'Income Management',
    '/expenses': 'Expense Tracking',
    '/budget': 'Budget Planning',
    '/goals': 'Financial Goals',
    '/reports': 'Reports & Analytics',
    '/notifications': 'Notifications',
    '/profile': 'My Profile',
    '/ai-mentor': 'AI Budgeting Mentor',
    '/calendar': 'Visual Calendar',
};

export default function Topbar({ collapsed, onMenuToggle }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [markingRead, setMarkingRead] = useState(false);
    const notifRef = useRef(null);

    const pageName = pageNames[location.pathname] || 'PFMS';

    const toggleTheme = () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        localStorage.setItem('theme', next);
        document.documentElement.setAttribute('data-theme', next);
    };

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, []);

    useEffect(() => {
        if (user) {
            api.get('/api/notifications/unread/count').then(r => setUnreadCount(r.data.data)).catch(() => { });
            api.get('/api/notifications/unread').then(r => setNotifications(r.data.data?.slice(0, 5) || [])).catch(() => { });
        }
    }, [user]);

    useEffect(() => {
        const handler = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const markAllRead = async () => {
        setMarkingRead(true);
        try {
            await api.patch('/api/notifications/read-all');
            setUnreadCount(0);
            setNotifications([]);
        } finally { setMarkingRead(false); }
    };

    const initials = user
        ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || user.username?.[0]?.toUpperCase()
        : '?';

    return (
        <header className={`topbar ${collapsed ? 'sidebar-collapsed' : ''}`}>
            <div className="topbar-left">
                <button className="btn-icon" onClick={onMenuToggle}>
                    <Menu size={18} />
                </button>
                <div>
                    <h1 className="page-title">{pageName}</h1>
                </div>
            </div>

            <div className="topbar-right">
                {/* Theme Toggle */}
                <button className="btn-icon" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                {/* Notifications */}
                <div className="relative" ref={notifRef}>
                    <button
                        className="btn-icon relative"
                        onClick={() => setNotifOpen(!notifOpen)}
                        id="notif-button"
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                        )}
                    </button>

                    {notifOpen && (
                        <div className="notif-dropdown">
                            <div className="flex items-center justify-between" style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--border)' }}>
                                <span className="font-semibold">Notifications</span>
                                {unreadCount > 0 && (
                                    <button className="btn btn-ghost btn-sm" onClick={markAllRead} disabled={markingRead}>
                                        {markingRead ? 'Marking...' : 'Mark all read'}
                                    </button>
                                )}
                            </div>
                            {notifications.length === 0 ? (
                                <div className="empty-state" style={{ padding: '32px 16px' }}>
                                    <div className="empty-state-icon" style={{ fontSize: 32 }}>🔔</div>
                                    <div className="empty-state-title" style={{ fontSize: 14 }}>No unread notifications</div>
                                </div>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
                                        <div style={{ fontSize: 20 }}>{n.title.split(' ')[0]}</div>
                                        <div>
                                            <div className="font-semibold text-sm">{n.title.slice(n.title.indexOf(' ') + 1)}</div>
                                            <div className="text-xs text-muted mt-1">{n.message}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
                                <button className="btn btn-ghost btn-sm w-full" onClick={() => { navigate('/notifications'); setNotifOpen(false); }}>
                                    View all notifications
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* User Avatar */}
                <button className="avatar" onClick={() => navigate('/profile')} style={{ cursor: 'pointer', border: '2px solid var(--border-strong)' }}>
                    {user?.profilePicturePath
                        ? <img src={user.profilePicturePath} alt="Profile" />
                        : initials
                    }
                </button>
            </div>
        </header>
    );
}
