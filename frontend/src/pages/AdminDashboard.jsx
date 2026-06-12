import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    CreditCard,
    TrendingDown,
    Target,
    Activity,
    Shield,
    Trash2,
    Search,
    CalendarDays,
    X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../utils/api';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalIncomes: 0,
        totalExpenses: 0,
        totalGoals: 0
    });
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [userActivities, setUserActivities] = useState([]);
    const [showActivityModal, setShowActivityModal] = useState(false);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [statsRes, usersRes] = await Promise.all([
                    api.get('/api/admin/stats'),
                    api.get('/api/admin/users')
                ]);

                setStats(statsRes.data);
                setUsers(usersRes.data);
            } catch (error) {
                console.error('Error fetching admin data:', error);
                toast.error('Failed to load admin dashboard data');
            } finally {
                setLoading(false);
            }
        };

        if (user?.roles?.includes('ROLE_ADMIN')) {
            fetchAdminData();
        }
    }, [user]);

    const handleRemoveUser = async (userId, username) => {
        if (!window.confirm(`Are you sure you want to permanently remove user ${username}? This action cannot be undone.`)) return;
        try {
            await api.delete(`/api/admin/users/${userId}`);
            toast.success(`User ${username} removed successfully`);
            setUsers(users.filter(u => u.id !== userId));
            setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
        } catch (error) {
            console.error('Error removing user:', error);
            toast.error('Failed to remove user');
        }
    };

    const handleOpenActivity = async (u) => {
        setSelectedUser(u);
        try {
            const res = await api.get(`/api/admin/users/${u.id}/activity`);
            setUserActivities(res.data);
            setShowActivityModal(true);
        } catch (error) {
            console.error('Error fetching activity:', error);
            toast.error('Failed to load user activity log');
        }
    };

    if (!user?.roles?.includes('ROLE_ADMIN')) {
        return (
            <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <Shield size={64} color="var(--error)" style={{ margin: '0 auto 16px' }} />
                    <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>Access Denied</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>You do not have administrative privileges to view this page.</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const statCards = [
        { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'var(--primary)', bg: 'rgba(56, 189, 248, 0.1)' },
        { title: 'Total Incomes', value: stats.totalIncomes, icon: CreditCard, color: 'var(--success)', bg: 'rgba(52, 211, 153, 0.1)' },
        { title: 'Total Expenses', value: stats.totalExpenses, icon: TrendingDown, color: 'var(--error)', bg: 'rgba(248, 113, 113, 0.1)' },
        { title: 'Total Goals', value: stats.totalGoals, icon: Target, color: 'var(--warning)', bg: 'rgba(251, 191, 36, 0.1)' }
    ];

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Shield className="page-icon" /> Administrator Dashboard
                    </h1>
                    <p className="page-subtitle">Manage platform users and view system statistics</p>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                {statCards.map((stat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="card"
                        style={{ display: 'flex', alignItems: 'center', padding: '24px' }}
                    >
                        <div style={{
                            width: 56,
                            height: 56,
                            borderRadius: '16px',
                            background: stat.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '20px'
                        }}>
                            <stat.icon size={28} color={stat.color} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '4px' }}>{stat.title}</p>
                            <h3 style={{ fontSize: '28px', fontWeight: 'bold' }}>{stat.value.toLocaleString()}</h3>
                        </div>
                    </motion.div>
                ))}
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
            >
                <div style={{ padding: '24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Activity size={24} color="var(--primary)" />
                        <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>User Management</h2>
                    </div>
                    <div className="search-bar" style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px 16px 10px 40px',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-main)',
                                background: 'var(--bg-base)',
                                color: 'var(--text-primary)',
                                outline: 'none'
                            }}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-base)', borderBottom: '1px solid var(--border-main)' }}>
                                <th style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>User</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Email</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Roles</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Joined</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Status</th>
                                <th style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((u) => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background 0.2s' }}>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{
                                                    width: 36, height: 36, borderRadius: '50%',
                                                    background: 'var(--bg-focus)', display: 'flex',
                                                    alignItems: 'center', justifyContent: 'center',
                                                    color: 'var(--primary)', fontWeight: 'bold'
                                                }}>
                                                    {(u.firstName?.[0] || u.username[0]).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 500 }}>{u.firstName} {u.lastName}</div>
                                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>@{u.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontSize: '14px' }}>{u.email}</td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                {u.roles.map(role => (
                                                    <span key={role} style={{
                                                        padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 500,
                                                        background: role === 'ROLE_ADMIN' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                                        color: role === 'ROLE_ADMIN' ? 'var(--error)' : 'var(--primary)'
                                                    }}>
                                                        {role.replace('ROLE_', '')}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                                            {u.createdAt ? format(new Date(u.createdAt), 'MMM dd, yyyy') : 'N/A'}
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <span style={{
                                                padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 500,
                                                background: u.isEnabled ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: u.isEnabled ? 'var(--success)' : 'var(--error)'
                                            }}>
                                                {u.isEnabled ? 'Active' : 'Disabled'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button
                                                    onClick={() => handleOpenActivity(u)}
                                                    className="btn-icon"
                                                    title="View Activity Log"
                                                    style={{ color: 'var(--primary)', background: 'rgba(56, 189, 248, 0.1)' }}
                                                >
                                                    <CalendarDays size={18} />
                                                </button>
                                                {u.username !== user.username && (
                                                    <button
                                                        onClick={() => handleRemoveUser(u.id, u.username)}
                                                        className="btn-icon"
                                                        title="Remove User"
                                                        style={{ color: 'var(--error)', background: 'rgba(248, 113, 113, 0.1)' }}
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                                        No users found matching "{searchTerm}"
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {showActivityModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
                }}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        style={{
                            background: 'var(--bg-card)', padding: '24px', borderRadius: '16px',
                            width: '90%', maxWidth: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column',
                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px', marginBottom: '16px' }}>
                            <div>
                                <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>Activity Log</h2>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Timeline for @{selectedUser?.username}</p>
                            </div>
                            <button onClick={() => setShowActivityModal(false)} className="btn-icon">
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ overflowY: 'auto', flex: 1, paddingRight: '12px' }}>
                            {userActivities.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {userActivities.map((log) => (
                                        <div key={log.id} style={{ display: 'flex', gap: '16px', borderLeft: '2px solid var(--border-strong)', paddingLeft: '16px', position: 'relative' }}>
                                            <div style={{
                                                position: 'absolute', left: '-6px', top: '0',
                                                width: '10px', height: '10px', borderRadius: '50%',
                                                background: log.action === 'LOGIN' ? 'var(--success)' : (log.action === 'LOGOUT' ? 'var(--warning)' : 'var(--primary)')
                                            }} />
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                    <span style={{ fontWeight: 600, fontSize: '14px' }}>{log.action}</span>
                                                    <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                                        {format(new Date(log.createdAt), 'MMM dd, hh:mm a')}
                                                    </span>
                                                </div>
                                                <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{log.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-tertiary)' }}>
                                    <Activity size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                                    <p>No activity recorded yet for this user.</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
