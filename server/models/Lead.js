const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String },
    company: { type: String },
    industry: { type: String },
    source: { type: String },
    emailStatus: { type: String, default: 'valid' },
    phoneStatus: { type: String, default: 'valid' },
    websiteValid: { type: Boolean, default: true },
    hasTechnicalRequirements: { type: Boolean, default: false },
    hasBudget: { type: Boolean, default: false },
    hasStakeholderMapping: { type: Boolean, default: false },
    procurementContactIdentified: { type: Boolean, default: false },
    technicalDiscoveryCompleted: { type: Boolean, default: false },
    engagementFrequency: { type: Number, default: 0 },
    lastResponseDays: { type: Number, default: 0 },
    activitiesLogged: { type: Number, default: 0 },
    expectedActivities: { type: Number, default: 8 },
    lastUpdatedDays: { type: Number, default: 0 },
    inconsistentStages: { type: Boolean, default: false },
    outreachCount: { type: Number, default: 0 },
    websiteVisits: { type: Number, default: 0 },
    emailOpens: { type: Number, default: 0 },
    webinarAttended: { type: Boolean, default: false },
    demoRequested: { type: Boolean, default: false },
    dealId: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Lead', LeadSchema);
