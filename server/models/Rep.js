const mongoose = require('mongoose');

const RepSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    historicalAccuracy: { type: Number, default: 0.7 },
    totalDeals: { type: Number, default: 0 },
    wonDeals: { type: Number, default: 0 },
    avgDealCycle: { type: Number, default: 30 }
}, { timestamps: true });

module.exports = mongoose.model('Rep', RepSchema);
