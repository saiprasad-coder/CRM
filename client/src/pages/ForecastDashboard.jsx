import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { Edit2 } from 'lucide-react';
import { useState } from 'react';
import CustomerFormModal from '../components/UI/CustomerFormModal';

export default function ForecastDashboard() {
    const { analysisData } = useAppContext();
    const [editItem, setEditItem] = useState(null);

    if (!analysisData.length) return <div>No data available</div>;

    const deals = analysisData.filter(r => r.deal && r.deal.stage !== 'Closed Lost');

    const chartData = deals.map(r => ({
        name: r.deal.title.substring(0, 15) + '...',
        Original: r.deal.value,
        Corrected: r.forecast?.CorrectedForecastValue || 0,
        Variance: r.forecast?.Variance || 0
    }));

    const totalOriginal = deals.reduce((sum, r) => sum + r.deal.value, 0);
    const totalCorrected = deals.reduce((sum, r) => sum + (r.forecast?.CorrectedForecastValue || 0), 0);
    const variance = totalOriginal - totalCorrected;
    const variancePct = Math.round((variance / totalOriginal) * 100) || 0;

    return (
        <div className="animate-in">
            <div style={{ marginBottom: '28px' }}>
                <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>📈 Forecast Accuracy & Correction</h2>
                <p className="text-secondary" style={{ fontSize: '14px' }}>Correcting manual forecasts based on Rep Reliability and Data Confidence</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '24px' }}>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Original Forecast (Raw)</div>
                    <div className="mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>${totalOriginal.toLocaleString()}</div>
                </div>
                <div style={{ background: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.25)', borderRadius: 'var(--radius-md)', padding: '24px' }}>
                    <div style={{ fontSize: '13px', color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', fontWeight: 600 }}>Corrected Forecast (AI)</div>
                    <div className="mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--blue)' }}>${totalCorrected.toLocaleString()}</div>
                </div>
                <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '24px' }}>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Forecast Overestimation</div>
                    <div className="mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--coral)' }}>${variance.toLocaleString()} <span style={{ fontSize: '16px', opacity: 0.8 }}>({variancePct}%)</span></div>
                </div>
            </div>

            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '26px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '15px', marginBottom: '20px' }}>Forecast Variance by Deal</h3>
                <div style={{ height: '400px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} angle={-25} textAnchor="end" />
                            <YAxis yAxisId="left" stroke="var(--text-secondary)" tick={{ fontSize: 12 }} tickFormatter={(val) => `$${val / 1000}k`} />
                            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--card-border)', borderRadius: '8px' }} formatter={(val) => `$${val.toLocaleString()}`} />
                            <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '13px' }} />
                            <Bar yAxisId="left" dataKey="Original" fill="var(--text-muted)" radius={[4, 4, 0, 0]} barSize={24} />
                            <Bar yAxisId="left" dataKey="Corrected" fill="var(--blue)" radius={[4, 4, 0, 0]} barSize={24} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '22px', overflow: 'hidden' }}>
                <h3 style={{ fontSize: '14px', marginBottom: '18px' }}>Forecast Correction Breakdown</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                        <thead>
                            <tr>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Deal</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Sales Rep</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>DCS</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Original Value</th>
                                <th style={{ color: 'var(--blue)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Corrected Value</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Trust Score</th>
                                <th style={{ color: 'var(--text-muted)', textTransform: 'uppercase', padding: '10px 14px', borderBottom: '1px solid var(--card-border)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deals.map((r, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{r.deal.title}</td>
                                    <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>{r.rep?.name || 'N/A'} <span style={{ fontSize: '10px', opacity: 0.6 }}>(acc: {r.rep?.historicalAccuracy || 0})</span></td>
                                    <td style={{ padding: '12px 14px', color: r.dcs >= 70 ? 'var(--green)' : 'var(--amber)' }}>{r.dcs}</td>
                                    <td className="mono" style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>${r.deal.value.toLocaleString()}</td>
                                    <td className="mono" style={{ padding: '12px 14px', color: 'var(--blue)', fontWeight: 600 }}>${r.forecast?.CorrectedForecastValue?.toLocaleString() || 0}</td>
                                    <td style={{ padding: '12px 14px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ flex: 1, height: '4px', background: 'var(--surface2)', borderRadius: '2px', overflow: 'hidden', minWidth: '60px' }}>
                                                <div style={{ height: '100%', width: `${r.forecast?.ForecastTrustScore || 0}%`, background: r.forecast?.ForecastTrustScore >= 70 ? 'var(--green)' : 'var(--amber)' }} />
                                            </div>
                                            <span className="mono" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{r.forecast?.ForecastTrustScore}%</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '12px 14px' }}>
                                        <button
                                            onClick={() => setEditItem(r)}
                                            style={{ color: 'var(--blue)', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                            title="Edit Forecast Inputs"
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
