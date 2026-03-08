import { AlertBanner } from '../components/UI/Shared';
import { Edit2 } from 'lucide-react';
import { useState } from 'react';
import CustomerFormModal from '../components/UI/CustomerFormModal';

export default function PipelineDashboard() {
    const { analysisData } = useAppContext();
    const { alerts } = useOutletContext();
    const [editItem, setEditItem] = useState(null);
    const dashAlerts = alerts.filter(a => a.route === '/dashboard/pipeline');

    if (!analysisData.length) return <div>No data available</div>;

    const deals = analysisData.filter(r => r.deal && !['Closed Won', 'Closed Lost'].includes(r.deal.stage));

    const scatterData = deals.map(r => ({
        name: r.deal.title,
        stagnation: r.StagnationRiskPct,
        dropOff: r.DropOffProbability,
        value: r.deal.value,
        size: Math.max(100, Math.min(1000, r.deal.value / 200)),
        fill: r.DropOffProbability >= 60 ? 'var(--coral)' : r.StagnationRiskPct >= 50 ? 'var(--amber)' : 'var(--blue)'
    }));

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div style={{ background: 'var(--surface)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '8px', zIndex: 1000 }}>
                    <div style={{ fontWeight: 700, marginBottom: '6px' }}>{data.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Value: <span className="mono" style={{ color: 'var(--text-primary)' }}>${data.value.toLocaleString()}</span></div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Stagnation Risk: <span className="mono" style={{ color: 'var(--text-primary)' }}>{data.stagnation}%</span></div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Drop-off Prob: <span className="mono" style={{ color: 'var(--coral)', fontWeight: 600 }}>{data.dropOff}%</span></div>
                </div>
            );
        }
        return null;
    };

    const getUrgency = (dropOff, stag) => {
        if (dropOff >= 60) return <span className="pill coral">Critical Risk</span>;
        if (stag >= 50) return <span className="pill amber">Stagnating</span>;
        return <span className="pill blue">On Track</span>;
    };

    return (
        <div className="animate-in">
            <div style={{ marginBottom: '28px' }}>
                <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>📉 Pipeline Risk & Deal Health</h2>
                <p className="text-secondary" style={{ fontSize: '14px' }}>Identify stagnating deals and compute drop-off probabilities</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                {dashAlerts.map((a, i) => <AlertBanner key={i} {...a} />)}
            </div>

            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Risk Matrix: Stagnation vs Drop-Off</h3>
                <div style={{ height: '360px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis type="number" dataKey="stagnation" name="Stagnation Risk" unit="%" domain={[0, 100]} stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                            <YAxis type="number" dataKey="dropOff" name="Drop-Off Probability" unit="%" domain={[0, 100]} stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                            <Scatter data={scatterData} fill="var(--blue)">
                                {scatterData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={0.7} />
                                ))}
                            </Scatter>
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--coral)' }}></div> High Risk (&gt;60% Drop-off)</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--amber)' }}></div> Stagnating (&gt;50% Stagnation)</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--blue)' }}></div> On Track</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '24px' }}>

                {/* Kanban Board style Risk List */}
                <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <h3 style={{ fontSize: '14px', marginBottom: '4px' }}>Critical Deals requiring Attention</h3>
                    {deals.filter(d => d.DropOffProbability >= 60).length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '20px 0' }}>✅ No critical deals currently.</div>}

                    {deals.filter(d => d.DropOffProbability >= 60).map(r => (
                        <div key={r.deal.id} style={{ background: 'rgba(255,94,125,0.08)', border: '1px solid rgba(255,94,125,0.2)', borderRadius: 'var(--radius-sm)', padding: '16px', position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                <div style={{ fontWeight: 600, fontSize: '14px' }}>{r.deal.title}</div>
                                <div className="mono" style={{ fontSize: '14px', color: 'var(--text-primary)' }}>${r.deal.value.toLocaleString()}</div>
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>{r.deal.company} • {r.deal.stage}</div>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {getUrgency(r.DropOffProbability, r.StagnationRiskPct)}
                                <span className="pill muted">{r.deal.daysInStage} days in stage</span>
                                <button
                                    onClick={() => setEditItem(r)}
                                    style={{ color: 'var(--blue)', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '2px 8px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}
                                >
                                    <Edit2 size={12} /> Edit
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px' }}>
                    <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Follow-Up Recommendations</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {deals.slice(0, 5).map(r => (
                            <div key={r.deal.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '2px' }}>{r.lead.name}</div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Last contact: {r.deal.lastContactDays}d ago</div>
                                </div>
                                {r.followUp?.StopFollowUpFlag ? (
                                    <span className="pill coral">🛑 Stop Outreach</span>
                                ) : (
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{r.followUp?.RecommendedFollowUpTime}</div>
                                        <div style={{ fontSize: '11px', color: 'var(--blue)' }}>via {r.followUp?.RecommendedChannel}</div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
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
