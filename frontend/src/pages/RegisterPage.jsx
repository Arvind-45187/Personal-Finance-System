import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Mail, Lock, User, Phone, UserPlus } from 'lucide-react';

const Field = ({ label, name, type = 'text', placeholder, icon: Icon, form, handleChange, showPass, setShowPass, errors }) => (
    <div className="form-group">
        <label className="form-label">{label}</label>
        <div className="relative">
            {Icon && <Icon size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />}
            <input
                name={name} type={name === 'password' ? (showPass ? 'text' : 'password') : type}
                className="form-input" style={{ paddingLeft: Icon ? 40 : 16, paddingRight: name === 'password' ? 40 : 16 }}
                placeholder={placeholder} value={form[name]} onChange={handleChange} id={name}
            />
            {name === 'password' && (
                <button type="button" onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            )}
        </div>
        {errors[name] && <span className="form-error">{errors[name]}</span>}
    </div>
);

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: '', email: '', password: '', firstName: '', lastName: '', phoneNumber: '' });
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    };

    const validate = () => {
        const errs = {};
        if (!form.username || form.username.length < 3) errs.username = 'Username must be at least 3 characters';
        if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
        if (!form.password || form.password.length < 8) errs.password = 'Password must be at least 8 characters';
        if (!form.firstName) errs.firstName = 'First name is required';
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setLoading(true);
        try {
            await register(form);
            toast.success('Account created! Welcome to Personal Finance Management System 🎉');
            navigate('/');
        } catch (err) {
            const msg = err.response?.data?.message || 'Registration failed';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card animate-slide-up" style={{ maxWidth: 520 }}>
                <div className="auth-logo">
                    <div className="auth-logo-icon">💰</div>
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Join Personal Finance Management System and take control of your finances</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="grid-2">
                        <Field label="First Name *" name="firstName" placeholder="John" icon={User} form={form} handleChange={handleChange} showPass={showPass} setShowPass={setShowPass} errors={errors} />
                        <Field label="Last Name" name="lastName" placeholder="Doe" form={form} handleChange={handleChange} showPass={showPass} setShowPass={setShowPass} errors={errors} />
                    </div>
                    <Field label="Username *" name="username" placeholder="johndoe123" icon={User} form={form} handleChange={handleChange} showPass={showPass} setShowPass={setShowPass} errors={errors} />
                    <Field label="Email Address *" name="email" type="email" placeholder="john@example.com" icon={Mail} form={form} handleChange={handleChange} showPass={showPass} setShowPass={setShowPass} errors={errors} />
                    <Field label="Password *" name="password" type="password" placeholder="Min 8 characters" icon={Lock} form={form} handleChange={handleChange} showPass={showPass} setShowPass={setShowPass} errors={errors} />
                    <Field label="Phone Number" name="phoneNumber" placeholder="+91 9876543210" icon={Phone} form={form} handleChange={handleChange} showPass={showPass} setShowPass={setShowPass} errors={errors} />

                    <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading} id="register-btn">
                        {loading ? <div className="spinner" /> : <><UserPlus size={18} /> Create Account</>}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
                    Already have an account?{' '}
                    <Link to="/login" className="auth-link">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
