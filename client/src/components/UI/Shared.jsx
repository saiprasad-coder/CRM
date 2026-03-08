export function AlertBanner({ type, icon, title, desc }) {
    return (
        <div style={{
            display: 'flex', alignItems: 'center', gap: '12px', padding: '13px 18px',
            borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: 500,
            background: `var(--${type}-glow)`,
            border: `1px solid rgba(var(--${type === 'coral' ? '255,94,125' : type === 'amber' ? '247,162,64' : '79,142,247'}), 0.25)`,
            color: `var(--${type})`, marginBottom: '10px'
        }}>
            <span style={{ fontSize: '17px', flexShrink: 0 }}>{icon}</span>
            <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, marginBottom: '1px' }}>{title}</div>
                <div style={{ opacity: 0.8, fontSize: '12px' }}>{desc}</div>
            </div>
        </div>
    );
}

export function ScoreRing({ score, label, name, company, trustLevel }) {
    const color = score >= 70 ? 'var(--green)' : score >= 40 ? 'var(--amber)' : 'var(--coral)';
    const C = 276.46;
    const offset = C - (score / 100) * C;

    return (
        <div style={{
            background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)',
            padding: '20px', textAlign: 'center', transition: 'var(--transition)'
        }}>
            <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 12px' }}>
                <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 100 100">
                    <circle fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" cx="50" cy="50" r="44" />
                    <circle fill="none" strokeWidth="8" strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease' }} cx="50" cy="50" r="44" stroke={color} strokeDasharray={C} strokeDashoffset={offset} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontFamily: 'Outfit', fontSize: '22px', fontWeight: 800, lineHeight: 1, color }}>{score}</span>
                    <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</span>
                </div>
            </div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{name}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{company}</div>
            <div style={{ marginTop: '10px' }}>
                <span className={`pill ${score >= 70 ? 'green' : score >= 40 ? 'amber' : 'coral'}`}>{trustLevel}</span>
            </div>
        </div>
    );
}
