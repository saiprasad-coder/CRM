// ════════════════════════════════════════════════════════════════════════════
//  CRM Intelligence Engine — Scoring Engine (Server-Side CommonJS)
// ════════════════════════════════════════════════════════════════════════════

// ── 1. Data Confidence Score ─────────────────────────────────────────────────
function calcDataConfidence(lead) {
    let score = 50; // Base score for a new record is lower; trust is earned

    // Positive Signals (B2B Discovery)
    if (lead.hasTechnicalRequirements) score += 10;
    if (lead.hasBudget) score += 10;
    if (lead.hasStakeholderMapping) score += 10;
    if (lead.procurementContactIdentified) score += 10;
    if (lead.technicalDiscoveryCompleted) score += 20;
    if (lead.webinarAttended) score += 5;
    if (lead.demoRequested) score += 5;

    // Negative Signals (Account Hygiene)
    const gap = Math.max(0, lead.expectedActivities - lead.activitiesLogged);
    score -= Math.min(20, gap * 3);

    if (lead.lastUpdatedDays > 30) score -= 30;
    else if (lead.lastUpdatedDays > 14) score -= 15;

    if (lead.emailStatus !== 'valid') score -= 20;
    if (lead.phoneStatus !== 'valid') score -= 20;
    if (!lead.websiteValid) score -= 15;
    if (lead.inconsistentStages) score -= 15;

    return Math.max(0, Math.min(100, Math.round(score)));
}

// ── 2. Lead Intent Analysis ───────────────────────────────────────────────────
function calcLeadIntent(lead, dcs) {
    const engagementScore = Math.min(100, lead.engagementFrequency * 10);
    let recencyScore;
    if (lead.lastResponseDays <= 1) recencyScore = 100;
    else if (lead.lastResponseDays <= 3) recencyScore = 82;
    else if (lead.lastResponseDays <= 7) recencyScore = 62;
    else if (lead.lastResponseDays <= 14) recencyScore = 40;
    else if (lead.lastResponseDays <= 30) recencyScore = 20;
    else recencyScore = 5;

    const responsivenessScore = Math.max(10, 100 - Math.max(0, lead.outreachCount - 3) * 7);
    const rawInterest = engagementScore * 0.6 + recencyScore * 0.4;
    const InterestScore = Math.round(rawInterest * (dcs / 100));
    const responseBonus = lead.lastResponseDays <= 2 ? 1.08 : 1.0;
    const rawIntent = (engagementScore * 0.4 + recencyScore * 0.4 + responsivenessScore * 0.2) * responseBonus;
    const IntentScore = Math.round(Math.min(100, rawIntent * (dcs / 100)));

    const SalesReadinessLevel =
        IntentScore >= 70 ? 'Hot' :
            IntentScore >= 45 ? 'Warm' :
                IntentScore >= 20 ? 'Cool' : 'Cold';

    return { InterestScore, IntentScore, SalesReadinessLevel };
}

// ── 3. Deal Health & Risk ─────────────────────────────────────────────────────
const STAGE_THRESHOLDS = {
    Prospecting: 14, Qualification: 21, Proposal: 14,
    Negotiation: 21, 'Closed Won': 999, 'Closed Lost': 999
};

function calcDealHealth(deal) {
    const threshold = STAGE_THRESHOLDS[deal.stage] || 21;
    const stagnationScore = Math.min(100, (deal.daysInStage / threshold) * 100);
    const silencePenalty = deal.lastContactDays > 5
        ? Math.min(45, (deal.lastContactDays - 5) * 5) : 0;
    const StagnationRiskPct = Math.round(Math.min(100, stagnationScore + silencePenalty));
    const DropOffProbability = Math.round(Math.min(95, StagnationRiskPct * 0.7 + deal.lastContactDays * 1.8));
    return { StagnationRiskPct, DropOffProbability };
}

// ── 4. Follow-Up Optimization ────────────────────────────────────────────────
function calcFollowUp(lead, deal) {
    const RecommendedFollowUpTime =
        deal.lastContactDays <= 1 ? '72 hours' :
            deal.lastContactDays <= 3 ? '48 hours' :
                deal.lastContactDays <= 7 ? '24 hours' : 'Immediate';

    const RecommendedChannel =
        lead.source === 'LinkedIn' ? 'LinkedIn' :
            lead.engagementFrequency >= 8 ? 'Phone Call' :
                lead.source === 'Inbound' ? 'Email' : 'Email';

    const StopFollowUpFlag = lead.outreachCount > 10 && lead.lastResponseDays > 14;
    return { RecommendedFollowUpTime, RecommendedChannel, StopFollowUpFlag };
}

// ── 5. Forecast Correction ───────────────────────────────────────────────────
function calcForecast(deal, rep, dcs) {
    const dcsNorm = dcs / 100;
    const CorrectedForecastValue = Math.round(deal.value * rep.historicalAccuracy * dcsNorm);
    const ForecastTrustScore = Math.round(rep.historicalAccuracy * dcsNorm * 100);
    const Variance = deal.value - CorrectedForecastValue;
    const VariancePct = Math.round((Variance / deal.value) * 100);
    return { CorrectedForecastValue, ForecastTrustScore, Variance, VariancePct };
}

// ── 6. Churn Detection ───────────────────────────────────────────────────────
function calcChurn(tickets) {
    let FrictionIndex = 0;
    const repeatCount = tickets.filter(t => t.isRepeat).length;
    FrictionIndex += Math.min(60, repeatCount * 20);
    const slowCount = tickets.filter(t => t.resolutionDays > 5).length;
    FrictionIndex += Math.min(30, slowCount * 10);
    FrictionIndex += Math.min(10, Math.max(0, tickets.length - 2) * 5);
    FrictionIndex = Math.min(100, Math.round(FrictionIndex));
    const ChurnRiskLevel = FrictionIndex >= 70 ? 'High' : FrictionIndex >= 40 ? 'Medium' : 'Low';
    return { FrictionIndex, ChurnRiskLevel };
}

// ── 7. Final Score & Actions ─────────────────────────────────────────────────
function calcFinalScore(intentScore, dcs, dropOffProbability) {
    const FinalScore = Math.round(Math.min(100, intentScore * (dcs / 100) * (1 - dropOffProbability / 100)));
    const actions = {
        highPriorityFollowUp: FinalScore > 70,
        managerIntervention: dcs < 40,
        dealRevivalRecommended: dropOffProbability > 60
    };
    return { FinalScore, actions };
}

// ── 8. Full Analysis Runner ───────────────────────────────────────────────────
function runFullAnalysis(data) {
    return data.leads.map(lead => {
        const deal = data.deals.find(d => d.id === lead.dealId) || null;
        const rep = deal ? (data.reps.find(r => r.id === deal.repId) || null) : null;
        const tickets = data.tickets.filter(t => t.customerId === lead.id);

        const dcs = calcDataConfidence(lead);
        const intentData = calcLeadIntent(lead, dcs);
        const dealHealth = deal ? calcDealHealth(deal) : { StagnationRiskPct: 0, DropOffProbability: 0 };
        const followUp = deal ? calcFollowUp(lead, deal) : null;
        const forecast = deal && rep ? calcForecast(deal, rep, dcs) : null;
        const churn = calcChurn(tickets);
        const finalData = calcFinalScore(intentData.IntentScore, dcs, dealHealth.DropOffProbability);

        return { lead, deal, rep, tickets, dcs, ...intentData, ...dealHealth, followUp, forecast, ...churn, ...finalData };
    });
}

module.exports = { calcDataConfidence, calcLeadIntent, calcDealHealth, calcFollowUp, calcForecast, calcChurn, calcFinalScore, runFullAnalysis };
