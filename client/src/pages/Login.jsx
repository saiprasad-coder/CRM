import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Brain, Mail, Lock } from 'lucide-react';

export default function Login() {
    const { login } = useAppContext();
    const [email, setEmail] = useState('admin@crm.ai');
    const [password, setPassword] = useState('crm2026');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const res = await login(email, password);
        if (!res.success) {
            setError(res.error || 'Invalid credentials. Please try again.');
            setLoading(false);
        }
        // On success, App.jsx AuthRoute will auto-redirect to /dashboard/trust
    };

    return (
        <div className="login-body" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh',
            background: `radial-gradient(ellipse 80% 60% at 20% -10%, rgba(79,142,247,0.22) 0%, transparent 60%),
                   radial-gradient(ellipse 60% 50% at 80% 110%, rgba(167,139,250,0.16) 0%, transparent 55%), var(--bg)`,
            overflow: 'hidden'
        }}>

            <div className="login-card" style={{
                background: 'rgba(13,20,36,0.80)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 'var(--radius-lg)', padding: '48px 44px', width: '420px',
                boxShadow: 'var(--shadow-card), 0 0 80px rgba(79,142,247,0.08)', position: 'relative', zIndex: 1,
                animation: 'fadeSlideUp 0.6s ease-out'
            }}>

                <div className="login-logo" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <div className="logo-icon" style={{
                        width: '44px', height: '44px', background: 'linear-gradient(135deg, var(--blue), var(--purple))',
                        borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0, boxShadow: '0 0 20px rgba(79,142,247,0.4)', color: 'white'
                    }}>
                        <Brain size={24} />
                    </div>
                    <div className="logo-text" style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '18px', color: 'var(--text-primary)', lineHeight: 1.2 }}>
                        CRM<span style={{ color: 'var(--blue)' }}>Intelligence</span><br />Engine
                    </div>
                </div>
                <p className="login-tagline" style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '36px' }}>
                    Trustworthy · Explainable · Action-oriented
                </p>

                <h2 className="login-title" style={{ fontSize: '26px', fontWeight: 700, marginBottom: '6px' }}>Welcome back</h2>
                <p className="login-subtitle" style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '32px' }}>
                    Sign in to your intelligence dashboard
                </p>

                {error && (
                    <div className="login-error show" style={{
                        background: 'rgba(255,94,125,0.12)', border: '1px solid rgba(255,94,125,0.3)',
                        borderRadius: 'var(--radius-sm)', color: 'var(--coral)', fontSize: '13px',
                        padding: '10px 14px', marginBottom: '16px'
                    }}>
                        ⚠ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                            Email Address
                        </label>
                        <div className="input-wrap" style={{ position: 'relative' }}>
                            <span className="input-icon" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}><Mail size={16} /></span>
                            <input
                                type="email" required
                                value={email} onChange={e => setEmail(e.target.value)}
                                style={{
                                    width: '100%', padding: '13px 16px 13px 42px', background: 'rgba(255,255,255,0.06)',
                                    border: '1px solid var(--card-border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                                    fontSize: '14px', outline: 'none', transition: 'var(--transition)'
                                }}
                            />
                        </div>
                    </div>
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                            Password
                        </label>
                        <div className="input-wrap" style={{ position: 'relative' }}>
                            <span className="input-icon" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}><Lock size={16} /></span>
                            <input
                                type="password" required
                                value={password} onChange={e => setPassword(e.target.value)}
                                style={{
                                    width: '100%', padding: '13px 16px 13px 42px', background: 'rgba(255,255,255,0.06)',
                                    border: '1px solid var(--card-border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                                    fontSize: '14px', outline: 'none', transition: 'var(--transition)'
                                }}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%', padding: '14px', background: loading ? 'linear-gradient(135deg, #00E5A0, #00b87a)' : 'linear-gradient(135deg, var(--blue), #6B5BE6)',
                            border: 'none', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '15px', fontWeight: 600,
                            cursor: loading ? 'default' : 'pointer', marginTop: '8px', transition: 'var(--transition)'
                        }}
                    >
                        {loading ? '✓ Authenticating…' : 'Sign In to Dashboard →'}
                    </button>
                </form>

                <p className="login-hint" style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '20px' }}>
                    Demo credentials: <span style={{ color: 'var(--text-secondary)' }}>admin@crm.ai</span> / <span style={{ color: 'var(--text-secondary)' }}>crm2026</span>
                </p>
            </div>
        </div>
    );
}
