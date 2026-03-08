// ════════════════════════════════════════════════════════════════════════════
//  CRM Intelligence Engine — Mock Data Layer
// ════════════════════════════════════════════════════════════════════════════

const CRM_DATA_KEY = 'crm_intelligence_v1';

const CRM_SEED = {
  leads: [
    {
      id: 'L001', name: 'Alice Chen', email: 'alice.chen@techinc.com',
      company: 'TechInc Corp', source: 'Inbound',
      engagementFrequency: 8,   // contacts in last 30 days
      lastResponseDays: 2,       // days since last reply from prospect
      activitiesLogged: 6,       // actual CRM activity entries
      expectedActivities: 8,     // expected for this stage
      lastUpdatedDays: 1,        // days since record was last updated
      inconsistentStages: false, // stage progression was logical
      outreachCount: 4,          // total outreach attempts
      dealId: 'D001'
    },
    {
      id: 'L002', name: 'Ben Patel', email: 'ben.patel@cloudsoft.io',
      company: 'CloudSoft Inc', source: 'Outbound',
      engagementFrequency: 5, lastResponseDays: 4,
      activitiesLogged: 7, expectedActivities: 8,
      lastUpdatedDays: 3, inconsistentStages: false,
      outreachCount: 6, dealId: 'D002'
    },
    {
      id: 'L003', name: 'Carla Ruiz', email: 'c.ruiz@globalretail.com',
      company: 'GlobalRetail Corp', source: 'Referral',
      engagementFrequency: 2, lastResponseDays: 18,
      activitiesLogged: 3, expectedActivities: 8,
      lastUpdatedDays: 12, inconsistentStages: true,
      outreachCount: 9, dealId: 'D003'
    },
    {
      id: 'L004', name: 'David Kim', email: 'd.kim@finserve.com',
      company: 'FinServe Ltd', source: 'Inbound',
      engagementFrequency: 11, lastResponseDays: 1,
      activitiesLogged: 8, expectedActivities: 8,
      lastUpdatedDays: 0, inconsistentStages: false,
      outreachCount: 3, dealId: 'D004'
    },
    {
      id: 'L005', name: 'Emma North', email: 'e.north@apex.solutions',
      company: 'Apex Solutions', source: 'Outbound',
      engagementFrequency: 1, lastResponseDays: 35,
      activitiesLogged: 1, expectedActivities: 8,
      lastUpdatedDays: 28, inconsistentStages: true,
      outreachCount: 12, dealId: 'D005'
    },
    {
      id: 'L006', name: 'Frank Lee', email: 'frank.lee@buildco.net',
      company: 'BuildCo Ltd', source: 'Trade Show',
      engagementFrequency: 6, lastResponseDays: 6,
      activitiesLogged: 5, expectedActivities: 8,
      lastUpdatedDays: 5, inconsistentStages: false,
      outreachCount: 5, dealId: 'D006'
    },
    {
      id: 'L007', name: 'Grace Tran', email: 'g.tran@novatech.ai',
      company: 'NovaTech AI', source: 'Inbound',
      engagementFrequency: 9, lastResponseDays: 1,
      activitiesLogged: 7, expectedActivities: 8,
      lastUpdatedDays: 1, inconsistentStages: false,
      outreachCount: 4, dealId: 'D007'
    },
    {
      id: 'L008', name: 'Hugo Bell', email: 'h.bell@retailplus.com',
      company: 'RetailPlus', source: 'LinkedIn',
      engagementFrequency: 4, lastResponseDays: 9,
      activitiesLogged: 4, expectedActivities: 8,
      lastUpdatedDays: 7, inconsistentStages: false,
      outreachCount: 7, dealId: 'D008'
    },
    {
      id: 'L009', name: 'Iris Wang', email: 'i.wang@cybersec.io',
      company: 'CyberSec Inc', source: 'Outbound',
      engagementFrequency: 1, lastResponseDays: 22,
      activitiesLogged: 2, expectedActivities: 8,
      lastUpdatedDays: 18, inconsistentStages: true,
      outreachCount: 11, dealId: 'D009'
    },
    {
      id: 'L010', name: 'Jake Torres', email: 'j.torres@manucorp.com',
      company: 'ManuCorp', source: 'Referral',
      engagementFrequency: 7, lastResponseDays: 3,
      activitiesLogged: 6, expectedActivities: 8,
      lastUpdatedDays: 2, inconsistentStages: false,
      outreachCount: 5, dealId: 'D010'
    }
  ],

  deals: [
    { id:'D001', title:'Enterprise License',    company:'TechInc Corp',     value:85000,  stage:'Proposal',        daysInStage:12, lastContactDays:2,  repId:'R001', probability:0.65 },
    { id:'D002', title:'SaaS Bundle',            company:'CloudSoft Inc',    value:42000,  stage:'Qualification',   daysInStage:8,  lastContactDays:4,  repId:'R002', probability:0.55 },
    { id:'D003', title:'Retail Suite Pro',       company:'GlobalRetail Corp',value:120000, stage:'Negotiation',     daysInStage:32, lastContactDays:18, repId:'R003', probability:0.40 },
    { id:'D004', title:'Analytics Platform',     company:'FinServe Ltd',     value:65000,  stage:'Proposal',        daysInStage:6,  lastContactDays:1,  repId:'R001', probability:0.75 },
    { id:'D005', title:'Legacy Migration',       company:'Apex Solutions',   value:195000, stage:'Prospecting',     daysInStage:45, lastContactDays:35, repId:'R004', probability:0.20 },
    { id:'D006', title:'CRM Implementation',     company:'BuildCo Ltd',      value:38000,  stage:'Qualification',   daysInStage:14, lastContactDays:6,  repId:'R002', probability:0.60 },
    { id:'D007', title:'Security Audit Suite',   company:'NovaTech AI',      value:28000,  stage:'Proposal',        daysInStage:9,  lastContactDays:1,  repId:'R005', probability:0.70 },
    { id:'D008', title:'E-commerce Platform',    company:'RetailPlus',       value:155000, stage:'Negotiation',     daysInStage:18, lastContactDays:9,  repId:'R003', probability:0.50 },
    { id:'D009', title:'Zero Trust Network',     company:'CyberSec Inc',     value:210000, stage:'Prospecting',     daysInStage:7,  lastContactDays:22, repId:'R004', probability:0.35 },
    { id:'D010', title:'Factory Automation',     company:'ManuCorp',         value:95000,  stage:'Proposal',        daysInStage:11, lastContactDays:3,  repId:'R001', probability:0.68 }
  ],

  reps: [
    { id:'R001', name:'James Walker', historicalAccuracy:0.82, totalDeals:45, wonDeals:37, avgDealCycle:42 },
    { id:'R002', name:'Sarah Moon',   historicalAccuracy:0.71, totalDeals:38, wonDeals:27, avgDealCycle:38 },
    { id:'R003', name:'Carlos Vega',  historicalAccuracy:0.58, totalDeals:52, wonDeals:30, avgDealCycle:55 },
    { id:'R004', name:'Priya Singh',  historicalAccuracy:0.76, totalDeals:41, wonDeals:31, avgDealCycle:44 },
    { id:'R005', name:'Tom Hayes',    historicalAccuracy:0.90, totalDeals:29, wonDeals:26, avgDealCycle:31 }
  ],

  tickets: [
    { id:'T001', customerId:'L003', resolutionDays:8,  isRepeat:true,  severity:'High',     issue:'Data sync failure' },
    { id:'T002', customerId:'L003', resolutionDays:12, isRepeat:true,  severity:'High',     issue:'Data sync failure (2nd occurrence)' },
    { id:'T003', customerId:'L005', resolutionDays:15, isRepeat:true,  severity:'Critical', issue:'Platform outage' },
    { id:'T004', customerId:'L005', resolutionDays:6,  isRepeat:false, severity:'Medium',   issue:'Report generation error' },
    { id:'T005', customerId:'L005', resolutionDays:9,  isRepeat:true,  severity:'High',     issue:'API timeout (3rd occurrence)' },
    { id:'T006', customerId:'L008', resolutionDays:4,  isRepeat:false, severity:'Low',      issue:'UI layout glitch' },
    { id:'T007', customerId:'L008', resolutionDays:7,  isRepeat:true,  severity:'Medium',   issue:'Dashboard loading slowly' },
    { id:'T008', customerId:'L009', resolutionDays:11, isRepeat:true,  severity:'High',     issue:'Authentication failure' },
    { id:'T009', customerId:'L009', resolutionDays:3,  isRepeat:false, severity:'Low',      issue:'Email notification delay' },
    { id:'T010', customerId:'L001', resolutionDays:2,  isRepeat:false, severity:'Low',      issue:'Minor UI glitch' },
    { id:'T011', customerId:'L004', resolutionDays:1,  isRepeat:false, severity:'Low',      issue:'Password reset request' },
    { id:'T012', customerId:'L007', resolutionDays:2,  isRepeat:false, severity:'Low',      issue:'Feature inquiry' },
    { id:'T013', customerId:'L010', resolutionDays:3,  isRepeat:false, severity:'Medium',   issue:'Data export format mismatch' },
    { id:'T014', customerId:'L002', resolutionDays:2,  isRepeat:false, severity:'Low',      issue:'User access request' },
    { id:'T015', customerId:'L006', resolutionDays:5,  isRepeat:false, severity:'Medium',   issue:'Integration configuration help' }
  ]
};

// Initialize data on first run
function initData() {
  if (!localStorage.getItem(CRM_DATA_KEY)) {
    localStorage.setItem(CRM_DATA_KEY, JSON.stringify(CRM_SEED));
  }
  return JSON.parse(localStorage.getItem(CRM_DATA_KEY));
}

function getData() {
  const stored = localStorage.getItem(CRM_DATA_KEY);
  return stored ? JSON.parse(stored) : CRM_SEED;
}

function resetData() {
  localStorage.setItem(CRM_DATA_KEY, JSON.stringify(CRM_SEED));
  return CRM_SEED;
}
