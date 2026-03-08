import { AlertBanner } from '../components/UI/Shared';
import { Edit2 } from 'lucide-react';
import { useState } from 'react';
import CustomerFormModal from '../components/UI/CustomerFormModal';

export default function ChurnDashboard() {
    const { analysisData } = useAppContext();
    const { alerts } = useOutletContext();
    const [editItem, setEditItem] = useState(null);
    const dashAlerts = alerts.filter(a => a.route === '/dashboard/churn');

    if (!analysisData.length) return <div>No data available</div>;

    const chartData = analysisData.map(r => ({
        name: r.lead.name.split(' ')[0],
        tickets: r.tickets.length,
        friction: r.FrictionIndex,
        fill: r.ChurnRiskLevel === 'High' ? 'var(--coral)' : r.ChurnRiskLevel === 'Medium' ? 'var(--amber)' : 'var(--blue)'
    })).sort((a, b) => b.friction - a.friction);

    return (
        <div className="animate-in">
            <div style={{ marginBottom: '28px' }}>
                <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>🔥 Customer Friction & Churn</h2>
                <p className="text-secondary" style={{ fontSize: '14px' }}>Analyze support tickets, repeat issues, and predict account churn</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                {dashAlerts.map((a, i) => <AlertBanner key={i} {...a} />)}
            </div>

            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Friction Index by Customer</h3>
                <div style={{ height: '320px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                            <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 12 }} domain={[0, 100]} />
                            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--card-border)', borderRadius: '8px' }} />
                            <Bar dataKey="friction" name="Friction Index" radius={[4, 4, 0, 0]} barSize={32}>
                                {chartData.map((entry, index) => <Cell key={index} fill={entry.fill} fillOpacity={0.8} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px', overflow: 'hidden' }}>
                <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Support Ticket Analysis Table</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                        <thead>
                            <tr>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Customer / Lead</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Total Tickets</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Repeat Issues</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Avg Resolution</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Friction Index</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Churn Risk</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {analysisData.filter(r => r.tickets.length > 0).map((r, i) => {
                                const totalTickets = r.tickets.length;
                                const repeatIssues = r.tickets.filter(t => t.isRepeat).length;
                                const avgRes = Math.round(r.tickets.reduce((sum, t) => sum + t.resolutionDays, 0) / (totalTickets || 1));

                                return (
                                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                        <td style={{ padding: '12px 14px', fontWeight: 600 }}>{r.lead.name} <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block' }}>{r.lead.company}</span></td>
                                        <td className="mono" style={{ padding: '12px 14px', color: 'var(--text-primary)' }}>{totalTickets}</td>
                                        <td className="mono" style={{ padding: '12px 14px', color: repeatIssues > 0 ? 'var(--coral)' : 'var(--text-secondary)' }}>{repeatIssues}</td>
                                        <td className="mono" style={{ padding: '12px 14px', color: avgRes > 5 ? 'var(--amber)' : 'var(--text-secondary)' }}>{avgRes} days</td>
                                        <td className="mono" style={{ padding: '12px 14px', color: r.ChurnRiskLevel === 'High' ? 'var(--coral)' : r.ChurnRiskLevel === 'Medium' ? 'var(--amber)' : 'var(--text-primary)', fontWeight: 600 }}>{r.FrictionIndex}</td>
                                        <td style={{ padding: '12px 14px' }}>
                                            <span className={`pill ${r.ChurnRiskLevel === 'High' ? 'coral' : r.ChurnRiskLevel === 'Medium' ? 'amber' : 'muted'}`}>{r.ChurnRiskLevel}</span>
                                        </td>
                                        <td style={{ padding: '12px 14px' }}>
                                            <button
                                                onClick={() => setEditItem(r)}
                                                style={{ color: 'var(--blue)', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                                title="Edit Record"
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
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
