const mongoose = require('mongoose');

const DealSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    company: { type: String },
    value: { type: Number, default: 0 },
    stage: { type: String, enum: ['Discovery', 'Qualification', 'Technical Evaluation', 'Security Review', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'] },
    daysInStage: { type: Number, default: 0 },
    lastContactDays: { type: Number, default: 0 },
    repId: { type: String },
    probability: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Deal', DealSchema);
