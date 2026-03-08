const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    customerId: { type: String, required: true },
    resolutionDays: { type: Number, default: 1 },
    isRepeat: { type: Boolean, default: false },
    severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Low' },
    issue: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Ticket', TicketSchema);
