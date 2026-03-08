// ════════════════════════════════════════════════════════════════════════════
//  CRM Intelligence Engine — Scoring Engine
//  All formulas as specified in the system directive
// ════════════════════════════════════════════════════════════════════════════

// ── 1. Data Confidence Score (0–100) ────────────────────────────────────────
// Penalises missing activities, stale updates, stage inconsistencies, time decay
function calcDataConfidence(lead) {
    let score = 100;

    // Missing activity penalty (each missing = -5, max -30)
    const activityGap = Math.max(0, lead.expectedActivities - lead.activitiesLogged);
    score -= Math.min(30, activityGap * 5);

    // Stale CRM update penalty
    if (lead.lastUpdatedDays > 30) score -= 30;
    else if (lead.lastUpdatedDays > 14) score -= 20;
    else if (lead.lastUpdatedDays > 7) score -= 10;
    else if (lead.lastUpdatedDays > 3) score -= 5;

    // Time-based confidence decay beyond 30 days (additional)
    if (lead.lastUpdatedDays > 30) score -= 10;

    // Inconsistent stage changes
    if (lead.inconsistentStages) score -= 15;

    // Over-outreach reduces data reliability signal
    if (lead.outreachCount > 10) score -= 5;

    return Math.max(0, Math.min(100, Math.round(score)));
}

// ── 2. Lead Intent Analysis ──────────────────────────────────────────────────
// Returns InterestScore, IntentScore, SalesReadinessLevel
function calcLeadIntent(lead, dcs) {
    // Engagement frequency → 0–100 (10+ contacts = max)
    const engagementScore = Math.min(100, lead.engagementFrequency * 10);

    // Recency scoring based on days since last response
    let recencyScore;
    if (lead.lastResponseDays <= 1) recencyScore = 100;
    else if (lead.lastResponseDays <= 3) recencyScore = 82;
    else if (lead.lastResponseDays <= 7) recencyScore = 62;
    else if (lead.lastResponseDays <= 14) recencyScore = 40;
    else if (lead.lastResponseDays <= 30) recencyScore = 20;
    else recencyScore = 5;

    // Channel responsiveness score (inverse of outreach count beyond threshold)
    const responsivenessScore = Math.max(10, 100 - Math.max(0, lead.outreachCount - 3) * 7);

    // InterestScore: engagement + recency, tempered by DCS
    const rawInterest = engagementScore * 0.6 + recencyScore * 0.4;
    const InterestScore = Math.round(rawInterest * (dcs / 100));

    // IntentScore: fuller picture including responsiveness
    const responseBonus = lead.lastResponseDays <= 2 ? 1.08 : 1.0;
    const rawIntent = (engagementScore * 0.4 + recencyScore * 0.4 + responsivenessScore * 0.2) * responseBonus;
    const IntentScore = Math.round(Math.min(100, rawIntent * (dcs / 100)));

    // Sales Readiness Classification
    let SalesReadinessLevel;
    if (IntentScore >= 70) SalesReadinessLevel = 'Hot';
    else if (IntentScore >= 45) SalesReadinessLevel = 'Warm';
    else if (IntentScore >= 20) SalesReadinessLevel = 'Cool';
    else SalesReadinessLevel = 'Cold';

    return { InterestScore, IntentScore, SalesReadinessLevel };
}

// ── 3. Deal Health & Risk Detection ─────────────────────────────────────────
// Returns StagnationRiskPct, DropOffProbability
const STAGE_THRESHOLDS = {
    'Prospecting': 14,
    'Qualification': 21,
    'Proposal': 14,
    'Negotiation': 21,
    'Closed Won': 999,
    'Closed Lost': 999
};

function calcDealHealth(deal) {
    const threshold = STAGE_THRESHOLDS[deal.stage] || 21;

    // How far the deal is past the expected stage time
    const stagnationScore = Math.min(100, (deal.daysInStage / threshold) * 100);

    // Communication silence penalty (beyond 5 days = growing alarm)
    const silencePenalty = deal.lastContactDays > 5
        ? Math.min(45, (deal.lastContactDays - 5) * 5)
        : 0;

    const StagnationRiskPct = Math.round(Math.min(100, stagnationScore + silencePenalty));

    // Drop-off probability: stagnation × contact decay + silence multiplier
    const DropOffProbability = Math.round(
        Math.min(95,
            StagnationRiskPct * 0.7 +
            deal.lastContactDays * 1.8
        )
    );

    return { StagnationRiskPct, DropOffProbability };
}

// ── 4. Follow-Up Optimization ────────────────────────────────────────────────
// Returns RecommendedFollowUpTime, RecommendedChannel, StopFollowUpFlag
function calcFollowUp(lead, deal) {
    // Timing recommendation (based on days since last contact on the deal side)
    let RecommendedFollowUpTime;
    if (deal.lastContactDays <= 1) RecommendedFollowUpTime = '72 hours';   // give space
    else if (deal.lastContactDays <= 3) RecommendedFollowUpTime = '48 hours';
    else if (deal.lastContactDays <= 7) RecommendedFollowUpTime = '24 hours';
    else RecommendedFollowUpTime = 'Immediate';

    // Best-performing channel selection
    let RecommendedChannel;
    if (lead.source === 'LinkedIn') RecommendedChannel = 'LinkedIn';
    else if (lead.engagementFrequency >= 8) RecommendedChannel = 'Phone Call';
    else if (lead.source === 'Inbound') RecommendedChannel = 'Email';
    else if (lead.source === 'Trade Show') RecommendedChannel = 'Email';
    else RecommendedChannel = 'Email';

    // Buyer fatigue signal: high outreach attempts with prolonged silence
    const StopFollowUpFlag = lead.outreachCount > 10 && lead.lastResponseDays > 14;

    return { RecommendedFollowUpTime, RecommendedChannel, StopFollowUpFlag };
}

// ── 5. Forecast Correction ───────────────────────────────────────────────────
// CorrectedForecast = DealValue × RepAccuracy × DataConfidenceScore (normalized)
function calcForecast(deal, rep, dcs) {
    const dcsNorm = dcs / 100;
    const CorrectedForecastValue = Math.round(deal.value * rep.historicalAccuracy * dcsNorm);
    const ForecastTrustScore = Math.round(rep.historicalAccuracy * dcsNorm * 100);
    const Variance = deal.value - CorrectedForecastValue;
    const VariancePct = Math.round((Variance / deal.value) * 100);
    return { CorrectedForecastValue, ForecastTrustScore, Variance, VariancePct };
}

// ── 6. Customer Friction & Churn Detection ───────────────────────────────────
// Returns FrictionIndex, ChurnRiskLevel
function calcChurn(tickets) {
    let FrictionIndex = 0;

    // Repeat issue penalty (+20 each, cap 60)
    const repeatCount = tickets.filter(t => t.isRepeat).length;
    FrictionIndex += Math.min(60, repeatCount * 20);

    // Slow resolution penalty (+10 each beyond 5 days, cap 30)
    const slowCount = tickets.filter(t => t.resolutionDays > 5).length;
    FrictionIndex += Math.min(30, slowCount * 10);

    // Volume penalty (+5 per ticket beyond 2, cap 10)
    FrictionIndex += Math.min(10, Math.max(0, tickets.length - 2) * 5);

    FrictionIndex = Math.min(100, Math.round(FrictionIndex));

    let ChurnRiskLevel;
    if (FrictionIndex >= 70) ChurnRiskLevel = 'High';
    else if (FrictionIndex >= 40) ChurnRiskLevel = 'Medium';
    else ChurnRiskLevel = 'Low';

    return { FrictionIndex, ChurnRiskLevel };
}

// ── 7. Final Score & Automated Action Triggers ───────────────────────────────
// FinalScore = IntentScore × (DCS/100) × (1 − DropOffProbability/100)
function calcFinalScore(intentScore, dcs, dropOffProbability) {
    const dcsNorm = dcs / 100;
    const dropNorm = dropOffProbability / 100;
    const FinalScore = Math.round(Math.min(100, intentScore * dcsNorm * (1 - dropNorm)));

    const actions = {
        highPriorityFollowUp: FinalScore > 70,
        managerIntervention: dcs < 40,
        dealRevivalRecommended: dropOffProbability > 60
    };

    return { FinalScore, actions };
}

// ── 8. Full Analysis Over All Data ───────────────────────────────────────────
// Returns array of per-lead enriched intelligence records
function runFullAnalysis(data) {
    return data.leads.map(lead => {
        const deal = data.deals.find(d => d.id === lead.dealId) || null;
        const rep = deal ? (data.reps.find(r => r.id === deal.repId) || null) : null;
        const tickets = data.tickets.filter(t => t.customerId === lead.id);

        const dcs = calcDataConfidence(lead);
        const intentData = calcLeadIntent(lead, dcs);
        const dealHealth = deal ? calcDealHealth(deal) : { StagnationRiskPct: 0, DropOffProbability: 0 };
        const followUp = deal ? calcFollowUp(lead, deal) : null;
        const forecast = (deal && rep) ? calcForecast(deal, rep, dcs) : null;
        const churn = calcChurn(tickets);
        const finalData = calcFinalScore(intentData.IntentScore, dcs, dealHealth.DropOffProbability);

        return {
            lead, deal, rep, tickets,
            dcs,
            ...intentData,
            ...dealHealth,
            followUp,
            forecast,
            ...churn,
            ...finalData
        };
    });
}
