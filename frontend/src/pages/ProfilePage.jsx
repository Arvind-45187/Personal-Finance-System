import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { User, Mail, Phone, Lock, Camera, Save, Shield, Moon, Sun, Globe } from 'lucide-react';

export default function ProfilePage() {
    const { user, updateUser, fetchProfile } = useAuth();
    const [tab, setTab] = useState('profile');
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phoneNumber: '', currency: 'INR', themePreference: 'dark', monthlyIncomeTarget: '', monthlySavingTarget: '' });
    const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [saving, setSaving] = useState(false);
    const [changingPass, setChangingPass] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (user) setForm({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email || '',
            phoneNumber: user.phoneNumber || '',
            currency: user.currency || 'INR',
            themePreference: user.themePreference || 'dark',
            monthlyIncomeTarget: user.monthlyIncomeTarget || '',
            monthlySavingTarget: user.monthlySavingTarget || ''
        });
    }, [user]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await api.put('/api/user/update', form);
            updateUser(res.data.data);
            // Apply theme
            document.documentElement.setAttribute('data-theme', form.themePreference);
            localStorage.setItem('theme', form.themePreference);
            toast.success('Profile updated! ✅');
        } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
        finally { setSaving(false); }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passForm.newPassword !== passForm.confirmPassword) { toast.error('Passwords do not match'); return; }
        if (passForm.newPassword.length < 8) { toast.error('New password must be at least 8 characters'); return; }
        setChangingPass(true);
        try {
            await api.patch(`/api/user/change-password?currentPassword=${encodeURIComponent(passForm.currentPassword)}&newPassword=${encodeURIComponent(passForm.newPassword)}`);
            toast.success('Password changed successfully! 🔒');
            setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) { toast.error(err.response?.data?.message || 'Password change failed'); }
        finally { setChangingPass(false); }
    };

    const handlePictureUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('file', file);
        setUploading(true);
        try {
            const res = await api.post('/api/user/profile-picture', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            updateUser(res.data.data);
            toast.success('Profile picture updated!');
        } catch { toast.error('Upload failed'); }
        finally { setUploading(false); }
    };

    const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || user?.username?.[0]?.toUpperCase() : '?';
    const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A';

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-header-title">My Profile</h1>
                    <p className="page-header-subtitle">Manage your account settings and preferences</p>
                </div>
            </div>

            {/* Profile Header */}
            <div className="card mb-6" style={{ background: 'var(--gradient-primary)', border: 'none' }}>
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <div className="avatar avatar-lg" style={{ border: '3px solid rgba(255,255,255,0.3)' }}>
                            {user?.profilePicturePath ? <img src={user.profilePicturePath} alt="" /> : initials}
                        </div>
                        <label className="btn-icon" style={{ position: 'absolute', bottom: -4, right: -4, background: 'var(--bg-card)', width: 30, height: 30, cursor: 'pointer' }}>
                            {uploading ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <Camera size={14} />}
                            <input type="file" hidden accept="image/*" onChange={handlePictureUpload} />
                        </label>
                    </div>
                    <div>
                        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                            {user?.firstName} {user?.lastName}
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>@{user?.username}</p>
                        <div className="flex gap-2 mt-3">
                            {user?.roles?.map(r => <span key={r} className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>{r.replace('ROLE_', '')}</span>)}
                        </div>
                    </div>
                    <div className="ml-auto text-right" style={{ color: 'rgba(255,255,255,0.8)' }}>
                        <div className="text-sm">Member since</div>
                        <div className="font-semibold" style={{ color: '#fff' }}>{fmtDate(user?.createdAt)}</div>
                    </div>
                </div>
            </div>

            <div className="tabs mb-6">
                {[['profile', '👤 Profile'], ['password', '🔒 Security'], ['preferences', '⚙️ Preferences']].map(([key, label]) => (
                    <button key={key} className={`tab-item ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
                ))}
            </div>

            {tab === 'profile' && (
                <div className="card">
                    <h3 className="mb-5" style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>Profile Information</h3>
                    <form onSubmit={handleUpdateProfile} className="flex flex-col gap-5">
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">First Name</label>
                                <div className="relative">
                                    <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                                    <input className="form-input" style={{ paddingLeft: 40 }} placeholder="First name" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Last Name</label>
                                <input className="form-input" placeholder="Last name" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <div className="relative">
                                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                                <input className="form-input" style={{ paddingLeft: 40 }} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Phone Number</label>
                            <div className="relative">
                                <Phone size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                                <input className="form-input" style={{ paddingLeft: 40 }} placeholder="+91 9876543210" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
                            </div>
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Monthly Income Target (₹)</label>
                                <input className="form-input" type="number" placeholder="e.g. 100000" value={form.monthlyIncomeTarget} onChange={e => setForm({ ...form, monthlyIncomeTarget: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Monthly Savings Target (₹)</label>
                                <input className="form-input" type="number" placeholder="e.g. 30000" value={form.monthlySavingTarget} onChange={e => setForm({ ...form, monthlySavingTarget: e.target.value })} />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? <div className="spinner" /> : <><Save size={16} /> Save Changes</>}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {tab === 'password' && (
                <div className="card" style={{ maxWidth: 480 }}>
                    <h3 className="mb-5" style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>Change Password</h3>
                    <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
                        {['currentPassword', 'newPassword', 'confirmPassword'].map((field, i) => (
                            <div key={field} className="form-group">
                                <label className="form-label">{['Current Password', 'New Password', 'Confirm New Password'][i]}</label>
                                <div className="relative">
                                    <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                                    <input className="form-input" style={{ paddingLeft: 40 }} type="password" placeholder="••••••••"
                                        value={passForm[field]} onChange={e => setPassForm({ ...passForm, [field]: e.target.value })} />
                                </div>
                            </div>
                        ))}
                        <div className="card-glass mt-2">
                            <p className="text-xs text-secondary">🔒 Password requirements:</p>
                            <ul className="text-xs text-muted mt-2 ml-4" style={{ listStyle: 'disc' }}>
                                <li>At least 8 characters long</li>
                                <li>One uppercase letter</li>
                                <li>One lowercase letter</li>
                                <li>One number and special character</li>
                            </ul>
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={changingPass}>
                            {changingPass ? <div className="spinner" /> : <><Shield size={16} /> Change Password</>}
                        </button>
                    </form>
                </div>
            )}

            {tab === 'preferences' && (
                <div className="card" style={{ maxWidth: 480 }}>
                    <h3 className="mb-6" style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>App Preferences</h3>
                    <form onSubmit={handleUpdateProfile} className="flex flex-col gap-6">
                        <div className="form-group">
                            <label className="form-label">Theme</label>
                            <div className="flex gap-3">
                                {['dark', 'light'].map(t => (
                                    <button key={t} type="button"
                                        onClick={() => setForm({ ...form, themePreference: t })}
                                        className={`btn flex-1 ${form.themePreference === t ? 'btn-primary' : 'btn-ghost'}`}>
                                        {t === 'dark' ? <><Moon size={16} /> Dark Theme</> : <><Sun size={16} /> Light Theme</>}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Currency</label>
                            <div className="relative">
                                <Globe size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                                <select className="form-select" style={{ paddingLeft: 40 }} value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
                                    {[['INR', '₹ Indian Rupee'], ['USD', '$ US Dollar'], ['EUR', '€ Euro'], ['GBP', '£ British Pound'], ['AED', 'د.إ UAE Dirham'], ['SGD', 'S$ Singapore Dollar']].map(([code, label]) => (
                                        <option key={code} value={code}>{label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? <div className="spinner" /> : <><Save size={16} /> Save Preferences</>}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
