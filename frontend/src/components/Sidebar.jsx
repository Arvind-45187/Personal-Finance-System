import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, TrendingUp, TrendingDown, Target, PiggyBank,
    Bell, FileBarChart, User, LogOut, ChevronLeft, ChevronRight,
    Wallet, Settings, Sparkles, Calendar
} from 'lucide-react';

const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'Income', icon: TrendingUp, path: '/income' },
    { label: 'Expenses', icon: TrendingDown, path: '/expenses' },
    { label: 'Budget', icon: Wallet, path: '/budget' },
    { label: 'Goals', icon: Target, path: '/goals' },
    { label: 'Reports', icon: FileBarChart, path: '/reports' },
    { label: 'AI Mentor', icon: Sparkles, path: '/ai-mentor' },
    { label: 'Calendar', icon: Calendar, path: '/calendar' },
];

const bottomItems = [
    { label: 'Notifications', icon: Bell, path: '/notifications' },
    { label: 'Profile', icon: User, path: '/profile' },
];

export default function Sidebar({ collapsed, onToggle }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => { await logout(); navigate('/login'); };

    const initials = user
        ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || user.username?.[0]?.toUpperCase()
        : '?';

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            {/* Logo */}
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">💰</div>
                {!collapsed && <span className="sidebar-logo-text">PFMS</span>}
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                {!collapsed && <span className="nav-section-label">Navigation</span>}
                {navItems.map(({ label, icon: Icon, path }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === '/'}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        title={collapsed ? label : undefined}
                    >
                        <span className="nav-item-icon"><Icon size={18} /></span>
                        {!collapsed && <span>{label}</span>}
                    </NavLink>
                ))}

                {!collapsed && <span className="nav-section-label" style={{ marginTop: 8 }}>Account</span>}
                {bottomItems.map(({ label, icon: Icon, path }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        title={collapsed ? label : undefined}
                    >
                        <span className="nav-item-icon"><Icon size={18} /></span>
                        {!collapsed && <span>{label}</span>}
                    </NavLink>
                ))}

                {user?.roles?.includes('ROLE_ADMIN') && (
                    <NavLink
                        to="/admin"
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        title={collapsed ? 'Admin Dashboard' : undefined}
                        style={{ marginTop: 8, background: 'rgba(239, 68, 68, 0.05)', color: 'var(--error)' }}
                    >
                        <span className="nav-item-icon"><Settings size={18} color="var(--error)" /></span>
                        {!collapsed && <span style={{ fontWeight: 600, color: 'var(--error)' }}>Admin Panel</span>}
                    </NavLink>
                )}
            </nav>

            {/* Footer */}
            <div className="sidebar-footer">
                {!collapsed && (
                    <div className="flex items-center gap-3 mb-4 p-3" style={{ background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                        <div className="avatar" style={{ width: 34, height: 34, fontSize: 13 }}>{initials}</div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div className="truncate font-semibold text-sm">{user?.firstName} {user?.lastName}</div>
                            <div className="truncate text-xs text-muted">{user?.email}</div>
                        </div>
                    </div>
                )}
                <div className="flex gap-2">
                    <button
                        className="btn-icon flex-1"
                        onClick={handleLogout}
                        title="Logout"
                        style={{ justifyContent: 'center', color: 'var(--error)', borderColor: 'rgba(255,85,85,0.2)' }}
                    >
                        <LogOut size={16} />
                        {!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Logout</span>}
                    </button>
                    <button className="btn-icon" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
                        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                    </button>
                </div>
            </div>
        </aside>
    );
}
