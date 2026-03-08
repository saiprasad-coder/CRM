import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { Brain, ShieldCheck, BarChart2, TrendingUp, AlertTriangle, FileText, Bell, LogOut, RefreshCw, Plus } from 'lucide-react';
import CustomerFormModal from '../UI/CustomerFormModal';

export default function AppShell() {
    const { user, logout, analysisData, loadingData, fetchAnalysis } = useAppContext();
    const location = useLocation();

    const [time, setTime] = useState(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [refreshSpin, setRefreshSpin] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Fetch analysis data on mount
    useEffect(() => {
        fetchAnalysis();
        // eslint-disable-next-line
    }, []);

    const handleRefresh = async () => {
        setRefreshSpin(true);
        await fetchAnalysis();
        setTimeout(() => setRefreshSpin(false), 500);
    };

    // Compute Alerts from analysis results
    const alerts = [];
    if (analysisData && analysisData.length > 0) {
        analysisData.forEach(r => {
            if (r.dcs < 40) alerts.push({ type: 'coral', icon: '🚨', title: 'Unreliable CRM Data', desc: `${r.lead.name} — DCS: ${r.dcs}`, route: '/dashboard/trust' });
            if (r.DropOffProbability > 60 && r.deal) alerts.push({ type: 'coral', icon: '📉', title: 'Deal Likely to Drop', desc: `${r.deal.title} — Drop-off: ${r.DropOffProbability}%`, route: '/dashboard/pipeline' });
            if (r.actions?.managerIntervention) alerts.push({ type: 'amber', icon: '👔', title: 'Manager Intervention Required', desc: `${r.lead.name} — DCS below threshold`, route: '/dashboard/trust' });
            if (r.actions?.dealRevivalRecommended && r.deal) alerts.push({ type: 'amber', icon: '🔄', title: 'Deal Revival Recommended', desc: `${r.deal.title} — Stagnation: ${r.StagnationRiskPct}%`, route: '/dashboard/pipeline' });
            if (r.ChurnRiskLevel === 'High') alerts.push({ type: 'coral', icon: '🔥', title: 'High Churn Risk', desc: `${r.lead.name} — Friction: ${r.FrictionIndex}`, route: '/dashboard/churn' });
        });
    }

    const alertCount = alerts.length;

    const navStyle = ({ isActive }) => ({
        display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 20px',
        color: isActive ? 'var(--blue)' : 'var(--text-secondary)',
        background: isActive ? 'rgba(79,142,247,0.1)' : 'transparent',
        borderLeft: `3px solid ${isActive ? 'var(--blue)' : 'transparent'}`,
        fontSize: '13.5px', fontWeight: 500, transition: 'var(--transition)'
    });

    return (
        <div className="app-layout" style={{ display: 'flex', minHeight: '100vh' }}>

            {/* ─── SIDEBAR ─── */}
            <nav style={{ width: 'var(--sidebar-w)', background: 'var(--surface)', borderRight: '1px solid var(--card-border)', display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', zIndex: 100 }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '20px 20px 0', marginBottom: '8px' }}>
                    <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, var(--blue), var(--purple))', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                        <Brain size={20} />
                    </div>
                    <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '14px', lineHeight: 1.25 }}>
                        CRM<span style={{ color: 'var(--blue)' }}>Intelligence</span>
                    </div>
                </div>

                <div style={{ height: '1px', background: 'var(--card-border)', margin: '16px 0' }} />
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', padding: '0 20px', marginBottom: '6px' }}>Dashboards</div>

                <NavLink to="/dashboard/trust" style={navStyle}>
                    <ShieldCheck size={18} /><span>Data Trust</span>
                    {alerts.filter(a => a.route === '/dashboard/trust').length > 0 && <span className="nav-badge" style={{ display: 'block', marginLeft: 'auto', background: 'var(--coral)', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '10px' }}>{alerts.filter(a => a.route === '/dashboard/trust').length}</span>}
                </NavLink>
                <NavLink to="/dashboard/pipeline" style={navStyle}>
                    <BarChart2 size={18} /><span>Pipeline Health</span>
                    {alerts.filter(a => a.route === '/dashboard/pipeline').length > 0 && <span className="nav-badge" style={{ display: 'block', marginLeft: 'auto', background: 'var(--coral)', color: '#fff', padding: '1px 6px', fontSize: '10px', fontWeight: 700, borderRadius: '10px' }}>{alerts.filter(a => a.route === '/dashboard/pipeline').length}</span>}
                </NavLink>
                <NavLink to="/dashboard/forecast" style={navStyle}>
                    <TrendingUp size={18} /><span>Forecast Accuracy</span>
                </NavLink>
                <NavLink to="/dashboard/churn" style={navStyle}>
                    <AlertTriangle size={18} /><span>Churn & Friction</span>
                    {alerts.filter(a => a.route === '/dashboard/churn').length > 0 && <span className="nav-badge" style={{ display: 'block', marginLeft: 'auto', background: 'var(--coral)', color: '#fff', padding: '1px 6px', fontSize: '10px', fontWeight: 700, borderRadius: '10px' }}>{alerts.filter(a => a.route === '/dashboard/churn').length}</span>}
                </NavLink>

                <div style={{ height: '1px', background: 'var(--card-border)', margin: '16px 0' }} />
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', padding: '0 20px', marginBottom: '6px' }}>Reports</div>
                <NavLink to="/dashboard/reports" style={navStyle}>
                    <FileText size={18} /><span>Executive Reports</span>
                </NavLink>

                <div style={{ marginTop: 'auto', padding: '16px 20px', borderTop: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg, var(--blue), var(--purple))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, color: '#fff' }}>
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'Admin'}</div>
                        <div onClick={logout} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px', fontSize: '11px', color: 'var(--text-muted)' }}><LogOut size={12} /> Logout</div>
                    </div>
                </div>
            </nav>

            {/* ─── MAIN WRAPPER ─── */}
            <div style={{ marginLeft: 'var(--sidebar-w)', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

                {/* Top Bar */}
                <header style={{ position: 'sticky', top: 0, height: 'var(--header-h)', background: 'rgba(13,20,36,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', padding: '0 28px', gap: '16px', zIndex: 50 }}>
                    <div style={{ fontFamily: 'Outfit', fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)', flex: 1 }}>
                        CRM <span style={{ color: 'var(--blue)' }}>Intelligence</span> Engine
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums', background: 'rgba(255,255,255,0.04)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--card-border)' }}>
                        {time}
                    </div>

                    <button
                        onClick={() => setModalOpen(true)}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--blue)', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'var(--transition)' }}>
                        <Plus size={16} /> New Customer
                    </button>

                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--card-border)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: alertCount > 0 ? 'var(--amber)' : 'var(--text-secondary)', animation: alertCount > 0 ? 'bellShake 2s ease-in-out infinite' : 'none' }}
                        >
                            <Bell size={18} />
                        </button>
                        {alertCount > 0 && (
                            <span style={{ position: 'absolute', top: -4, right: -4, background: 'var(--coral)', color: '#fff', fontSize: '10px', fontWeight: 700, width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--surface)' }}>
                                {alertCount}
                            </span>
                        )}

                        {dropdownOpen && (
                            <div style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: '360px', background: 'var(--surface)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-card)', zIndex: 200, animation: 'fadeSlideDown 0.2s ease-out' }}>
                                <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--card-border)', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span>Active Alerts</span>
                                    <span style={{ color: 'var(--coral)', fontSize: '12px' }}>{alertCount} active</span>
                                </div>
                                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                                    {alertCount === 0 ? (
                                        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>✅ No active alerts</div>
                                    ) : (
                                        alerts.map((a, i) => (
                                            <div key={i} style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                                <span style={{ fontSize: '16px', flexShrink: 0, marginTop: '2px' }}>{a.icon}</span>
                                                <div>
                                                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{a.title}</div>
                                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{a.desc}</div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                {/* Dynamic Content */}
                <main className="content animate-in" style={{ flex: 1, padding: '28px', overflowX: 'hidden' }}>
                    {loadingData ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                            Recalculating intelligence models...
                        </div>
                    ) : (
                        <Outlet context={{ alerts }} />
                    )}
                </main>

                {/* App Footer */}
                <footer style={{ padding: '14px 28px', borderTop: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
                    <span>Last data recalculation: {time}</span>
                    <button onClick={handleRefresh} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.25)', color: 'var(--blue)', padding: '7px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, transition: 'var(--transition)' }}>
                        <RefreshCw size={14} className={refreshSpin ? "spin" : ""} style={{ transition: 'transform 0.5s ease', ...(refreshSpin ? { transform: 'rotate(360deg)' } : {}) }} />
                        Recalculate All
                    </button>
                </footer>

                {modalOpen && <CustomerFormModal onClose={() => setModalOpen(false)} />}
            </div>
        </div>
    );
}
