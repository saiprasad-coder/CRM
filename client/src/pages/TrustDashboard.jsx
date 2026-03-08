import { AlertBanner, ScoreRing } from '../components/UI/Shared';
import { Edit2 } from 'lucide-react';
import CustomerFormModal from '../components/UI/CustomerFormModal';
import { useState } from 'react';

export default function TrustDashboard() {
    const { analysisData } = useAppContext();
    const { alerts } = useOutletContext();
    const [editItem, setEditItem] = useState(null);
    const dashAlerts = alerts.filter(a => a.route === '/dashboard/trust');

    if (!analysisData.length) return <div>No data available</div>;

    const barData = analysisData.map(r => ({
        name: r.lead.name.split(' ')[0],
        dcs: r.dcs,
        fill: r.dcs >= 70 ? 'var(--green)' : r.dcs >= 40 ? 'var(--amber)' : 'var(--coral)'
    }));

    const high = analysisData.filter(r => r.dcs >= 70).length;
    const medium = analysisData.filter(r => r.dcs >= 40 && r.dcs < 70).length;
    const low = analysisData.filter(r => r.dcs < 40).length;
    const pieData = [
        { name: 'High (≥70)', value: high, fill: 'var(--green)' },
        { name: 'Medium (40–69)', value: medium, fill: 'var(--amber)' },
        { name: 'Low (<40)', value: low, fill: 'var(--coral)' }
    ];

    return (
        <div className="animate-in">
            <div style={{ marginBottom: '28px' }}>
                <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>🛡️ CRM Data Trust Dashboard</h2>
                <p className="text-secondary" style={{ fontSize: '14px' }}>Quantify and monitor the trustworthiness of CRM data across all leads</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                {dashAlerts.map((a, i) => <AlertBanner key={i} {...a} />)}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '14px', marginBottom: '24px' }}>
                {analysisData.map(r => (
                    <ScoreRing
                        key={r.lead.id}
                        score={r.dcs} label="DCS"
                        name={r.lead.name} company={r.lead.company}
                        trustLevel={`${r.dcs >= 70 ? 'High' : r.dcs >= 40 ? 'Medium' : 'Low'} Trust`}
                    />
                ))}
            </div>

            <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', marginBottom: '24px' }}>
                <div style={{ flex: '2 1 400px', background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px' }}>
                    <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Data Confidence Score <span className="pill blue" style={{ marginLeft: '8px' }}>DCS 0–100</span></h3>
                    <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} domain={[0, 100]} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--card-border)', borderRadius: '8px' }} />
                                <Bar dataKey="dcs" radius={[4, 4, 0, 0]}>
                                    {barData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={0.8} stroke={entry.fill} strokeWidth={1} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div style={{ flex: '1 1 200px', background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px' }}>
                    <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Trust Level Breakdown</h3>
                    <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={0.8} stroke={entry.fill} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--card-border)', borderRadius: '8px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px', overflow: 'hidden' }}>
                <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Lead Trust Analysis Table</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                        <thead>
                            <tr>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Lead</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Company</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Last Updated</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>DCS</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Trust Level</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {analysisData.map((r, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{r.lead.name}</td>
                                    <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>{r.lead.company}</td>
                                    <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>{r.lead.lastUpdatedDays}d ago</td>
                                    <td style={{ padding: '12px 14px', color: r.dcs >= 70 ? 'var(--green)' : r.dcs >= 40 ? 'var(--amber)' : 'var(--coral)', fontWeight: 800 }}>{r.dcs}</td>
                                    <td style={{ padding: '12px 14px' }}><span className={`pill ${r.dcs >= 70 ? 'green' : r.dcs >= 40 ? 'amber' : 'coral'}`}>{r.dcs >= 70 ? 'High' : r.dcs >= 40 ? 'Medium' : 'Low'}</span></td>
                                    <td style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {r.actions?.managerIntervention ? <span className="pill coral">⚠ Manager Review</span> : r.dcs >= 70 ? <span className="pill green">✓ Reliable</span> : <span className="pill amber">🔍 Audit CRM</span>}
                                        <button
                                            onClick={() => setEditItem(r)}
                                            style={{ color: 'var(--blue)', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                            title="Edit Lead"
                                        >
                                            <Edit2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {editItem && (
                <CustomerFormModal
                    onClose={() => setEditItem(null)}
                    editData={{ lead: editItem.lead, deal: editItem.deal }}
                />
            )}
        </div>
    );
}
