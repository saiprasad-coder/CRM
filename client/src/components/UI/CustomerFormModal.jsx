import { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { X, Trash2, CheckCircle, ShieldInfo } from 'lucide-react';

export default function CustomerFormModal({ onClose, editData = null }) {
    const { addCustomerData, updateCustomerData, deleteCustomerData, reps } = useAppContext();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('basic'); // 'basic' or 'discovery'

    const [lead, setLead] = useState({
        name: '', company: '', industry: '', emailStatus: 'valid', phoneStatus: 'valid',
        hasTechnicalRequirements: false, hasBudget: false, hasStakeholderMapping: false,
        procurementContactIdentified: false, technicalDiscoveryCompleted: false
    });

    const [deal, setDeal] = useState({
        title: '', value: '', stage: 'Discovery', repId: 'R801', competitorsInvolved: false
    });

    const [includeDeal, setIncludeDeal] = useState(false);

    useEffect(() => {
        if (editData) {
            if (editData.lead) {
                setLead({
                    name: editData.lead.name || '',
                    company: editData.lead.company || '',
                    industry: editData.lead.industry || '',
                    emailStatus: editData.lead.emailStatus || 'valid',
                    phoneStatus: editData.lead.phoneStatus || 'valid',
                    hasTechnicalRequirements: editData.lead.hasTechnicalRequirements || false,
                    hasBudget: editData.lead.hasBudget || false,
                    hasStakeholderMapping: editData.lead.hasStakeholderMapping || false,
                    procurementContactIdentified: editData.lead.procurementContactIdentified || false,
                    technicalDiscoveryCompleted: editData.lead.technicalDiscoveryCompleted || false
                });
            }
            if (editData.deal) {
                setDeal({
                    title: editData.deal.title || '',
                    value: editData.deal.value || '',
                    stage: editData.deal.stage || 'Discovery',
                    repId: editData.deal.repId || 'R801',
                    competitorsInvolved: editData.deal.competitorsInvolved || false
                });
                setIncludeDeal(true);
            }
        }
    }, [editData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const dealData = includeDeal && deal.title && deal.value ? {
            ...deal,
            value: Number(deal.value)
        } : null;

        let res;
        if (editData) {
            res = await updateCustomerData(
                editData.lead.id,
                lead,
                editData.deal ? editData.deal.id : null,
                dealData
            );
        } else {
            res = await addCustomerData(lead, dealData);
        }

        if (res.success) {
            onClose();
        } else {
            setError(res.error || 'Failed to save customer data');
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!editData || !window.confirm('Are you sure you want to delete this customer and all associated deals?')) return;

        setLoading(true);
        const res = await deleteCustomerData(editData.lead.id);
        if (res.success) {
            onClose();
        } else {
            setError(res.error || 'Failed to delete customer');
            setLoading(false);
        }
    };

    const Toggle = ({ label, value, onChange }) => (
        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', cursor: 'pointer', border: '1px solid var(--card-border)' }}>
            <span style={{ fontSize: '13px' }}>{label}</span>
            <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} style={{ accentColor: 'var(--blue)', width: '16px', height: '16px' }} />
        </label>
    );

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="animate-in" style={{ background: 'var(--surface)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '28px', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-card)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ padding: '6px', background: 'rgba(79,142,247,0.1)', color: 'var(--blue)', borderRadius: '8px' }}>
                            <ShieldInfo size={18} />
                        </div>
                        <h2 style={{ fontSize: '18px', fontWeight: 700 }}>{editData ? 'Manage Intelligence Record' : 'Create New Intelligence Record'}</h2>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        {editData && (
                            <button type="button" onClick={handleDelete} title="Purge Record" style={{ color: 'var(--coral)', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px' }}>
                                <Trash2 size={18} />
                            </button>
                        )}
                        <button onClick={onClose} style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                    </div>
                </div>

                {error && <div style={{ background: 'rgba(255,94,125,0.1)', color: 'var(--coral)', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', border: '1px solid rgba(255,94,125,0.2)' }}>{error}</div>}

                <div style={{ display: 'flex', gap: '20px', marginBottom: '24px', borderBottom: '1px solid var(--card-border)' }}>
                    <button onClick={() => setActiveTab('basic')} style={{ paddingBottom: '12px', borderBottom: `2px solid ${activeTab === 'basic' ? 'var(--blue)' : 'transparent'}`, color: activeTab === 'basic' ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: activeTab === 'basic' ? 700 : 500, fontSize: '14px', background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer' }}>Basic Info</button>
                    <button onClick={() => setActiveTab('discovery')} style={{ paddingBottom: '12px', borderBottom: `2px solid ${activeTab === 'discovery' ? 'var(--blue)' : 'transparent'}`, color: activeTab === 'discovery' ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: activeTab === 'discovery' ? 700 : 500, fontSize: '14px', background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer' }}>Discovery Signals</button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {activeTab === 'basic' ? (
                        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <h3 style={{ fontSize: '12px', color: 'var(--blue)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Core Identity</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <input required type="text" placeholder="Contact Name" value={lead.name} onChange={e => setLead({ ...lead, name: e.target.value })} style={{ gridColumn: 'span 2', width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '6px', color: '#fff', fontSize: '14px' }} />
                                    <input required type="text" placeholder="Company" value={lead.company} onChange={e => setLead({ ...lead, company: e.target.value })} style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '6px', color: '#fff', fontSize: '14px' }} />
                                    <select value={lead.industry} onChange={e => setLead({ ...lead, industry: e.target.value })} style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '6px', color: '#fff', fontSize: '14px' }}>
                                        <option value="" disabled style={{ color: '#000' }}>Industry</option>
                                        <option value="Technology" style={{ color: '#000' }}>Technology</option>
                                        <option value="Healthcare" style={{ color: '#000' }}>Healthcare</option>
                                        <option value="Finance" style={{ color: '#000' }}>Finance</option>
                                        <option value="Retail" style={{ color: '#000' }}>Retail</option>
                                        <option value="Manufacturing" style={{ color: '#000' }}>Manufacturing</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ padding: '14px', background: 'rgba(79,142,247,0.05)', borderRadius: '6px', border: '1px dashed rgba(79,142,247,0.2)' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                                    <input type="checkbox" checked={includeDeal} onChange={e => setIncludeDeal(e.target.checked)} style={{ accentColor: 'var(--blue)', width: '18px', height: '18px' }} />
                                    Active Sales Opportunity (Deal)
                                </label>
                            </div>

                            {includeDeal && (
                                <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <input required type="text" placeholder="Opportunity Title" value={deal.title} onChange={e => setDeal({ ...deal, title: e.target.value })} style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '6px', color: '#fff', fontSize: '14px' }} />
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <input required type="number" placeholder="Value ($)" value={deal.value} onChange={e => setDeal({ ...deal, value: e.target.value })} style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '6px', color: '#fff', fontSize: '14px' }} />
                                        <select value={deal.repId} onChange={e => setDeal({ ...deal, repId: e.target.value })} style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '6px', color: '#fff', fontSize: '14px' }}>
                                            {reps.map(r => <option key={r.id} value={r.id} style={{ color: '#000' }}>Rep: {r.name}</option>)}
                                        </select>
                                    </div>
                                    <select value={deal.stage} onChange={e => setDeal({ ...deal, stage: e.target.value })} style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', padding: '10px 14px', borderRadius: '6px', color: '#fff', fontSize: '14px' }}>
                                        <option value="Discovery" style={{ color: '#000' }}>Discovery</option>
                                        <option value="Qualification" style={{ color: '#000' }}>Qualification</option>
                                        <option value="Technical Evaluation" style={{ color: '#000' }}>Technical Evaluation</option>
                                        <option value="Security Review" style={{ color: '#000' }}>Security Review</option>
                                        <option value="Proposal" style={{ color: '#000' }}>Proposal</option>
                                        <option value="Negotiation" style={{ color: '#000' }}>Negotiation</option>
                                        <option value="Closed Won" style={{ color: '#000' }}>Closed Won</option>
                                        <option value="Closed Lost" style={{ color: '#000' }}>Closed Lost</option>
                                    </select>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <h3 style={{ fontSize: '12px', color: 'var(--purple)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Trust & Discovery Signals</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                                    <Toggle label="Technical Requirements Documented" value={lead.hasTechnicalRequirements} onChange={v => setLead({ ...lead, hasTechnicalRequirements: v })} />
                                    <Toggle label="Budget/BANT Confirmed" value={lead.hasBudget} onChange={v => setLead({ ...lead, hasBudget: v })} />
                                    <Toggle label="Stakeholders Mapped" value={lead.hasStakeholderMapping} onChange={v => setLead({ ...lead, hasStakeholderMapping: v })} />
                                    <Toggle label="Procurement Contact Identified" value={lead.procurementContactIdentified} onChange={v => setLead({ ...lead, procurementContactIdentified: v })} />
                                    <Toggle label="Technical Discovery Completed" value={lead.technicalDiscoveryCompleted} onChange={v => setLead({ ...lead, technicalDiscoveryCompleted: v })} />
                                </div>
                            </div>

                            {includeDeal && (
                                <div>
                                    <h3 style={{ fontSize: '12px', color: 'var(--amber)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Competitive Intelligence</h3>
                                    <Toggle label="Competitors Involved in Play" value={deal.competitorsInvolved} onChange={v => setDeal({ ...deal, competitorsInvolved: v })} />
                                </div>
                            )}

                            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '6px', border: '1px solid var(--card-border)' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <CheckCircle size={16} style={{ color: 'var(--green)', marginTop: '2px' }} />
                                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                        Updating these signals will immediately recalculate the **Data Confidence Score (DCS)** and **Forecast Probability**.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px', borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
                        <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: '6px', fontSize: '14px', color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer' }}>Cancel</button>
                        <button type="submit" disabled={loading} style={{ padding: '10px 24px', borderRadius: '6px', fontSize: '14px', fontWeight: 600, color: '#fff', background: 'var(--blue)', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
                            {loading ? 'Saving Intelligence...' : (editData ? 'Update Intelligence' : 'Create Record')}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
