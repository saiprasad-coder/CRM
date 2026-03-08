const express = require('express');
const auth = require('../middleware/auth');
const Lead = require('../models/Lead');
const Deal = require('../models/Deal');
const Rep = require('../models/Rep');
const Ticket = require('../models/Ticket');
const { runFullAnalysis } = require('../engine');

const router = express.Router();

// GET /api/analysis — Full intelligence analysis (protected)
router.get('/analysis', auth, async (req, res) => {
    try {
        const [leads, deals, reps, tickets] = await Promise.all([
            Lead.find().lean(),
            Deal.find().lean(),
            Rep.find().lean(),
            Ticket.find().lean()
        ]);
        const results = runFullAnalysis({ leads, deals, reps, tickets });
        res.json({ success: true, count: results.length, data: results });
    } catch (err) {
        res.status(500).json({ error: 'Analysis failed', details: err.message });
    }
});

// GET /api/leads
router.get('/leads', auth, async (req, res) => {
    try {
        const leads = await Lead.find().lean();
        res.json({ success: true, data: leads });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/deals
router.get('/deals', auth, async (req, res) => {
    try {
        const deals = await Deal.find().lean();
        res.json({ success: true, data: deals });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/reps
router.get('/reps', auth, async (req, res) => {
    try {
        const reps = await Rep.find().lean();
        res.json({ success: true, data: reps });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/tickets
router.get('/tickets', auth, async (req, res) => {
    try {
        const tickets = await Ticket.find().lean();
        res.json({ success: true, data: tickets });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/leads
router.post('/leads', auth, async (req, res) => {
    try {
        const newLead = new Lead({
            id: `L${Date.now()}`,
            name: req.body.name,
            company: req.body.company,
            industry: req.body.industry,
            emailStatus: req.body.emailStatus || 'valid',
            phoneStatus: req.body.phoneStatus || 'valid',
            websiteValid: req.body.websiteValid !== undefined ? req.body.websiteValid : true,
            hasTechnicalRequirements: req.body.hasTechnicalRequirements !== undefined ? req.body.hasTechnicalRequirements : false,
            hasBudget: req.body.hasBudget !== undefined ? req.body.hasBudget : false,
            hasStakeholderMapping: req.body.hasStakeholderMapping !== undefined ? req.body.hasStakeholderMapping : false,
            procurementContactIdentified: req.body.procurementContactIdentified !== undefined ? req.body.procurementContactIdentified : false,
            technicalDiscoveryCompleted: req.body.technicalDiscoveryCompleted !== undefined ? req.body.technicalDiscoveryCompleted : false,
            websiteVisits: req.body.websiteVisits || 0,
            emailOpens: req.body.emailOpens || 0,
            webinarAttended: req.body.webinarAttended !== undefined ? req.body.webinarAttended : false,
            demoRequested: req.body.demoRequested !== undefined ? req.body.demoRequested : false
        });
        const savedLead = await newLead.save();
        res.status(201).json({ success: true, data: savedLead });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create lead', details: err.message });
    }
});

// POST /api/deals
router.post('/deals', auth, async (req, res) => {
    try {
        const newDeal = new Deal({
            id: `D${Date.now()}`,
            leadId: req.body.leadId,
            title: req.body.title,
            value: req.body.value,
            stage: req.body.stage || 'Discovery',
            daysInStage: 0,
            lastContactDays: 0,
            repId: req.body.repId || 'R801', // Assign to default rep if none provided
            competitorsInvolved: req.body.competitorsInvolved !== undefined ? req.body.competitorsInvolved : false
        });
        const savedDeal = await newDeal.save();
        res.status(201).json({ success: true, data: savedDeal });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create deal', details: err.message });
    }
});

// PUT /api/leads/:id
router.put('/leads/:id', auth, async (req, res) => {
    try {
        const updatedLead = await Lead.findOneAndUpdate(
            { id: req.params.id },
            { $set: req.body },
            { new: true }
        );
        if (!updatedLead) return res.status(404).json({ error: 'Lead not found' });
        res.json({ success: true, data: updatedLead });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update lead', details: err.message });
    }
});

// DELETE /api/leads/:id
router.delete('/leads/:id', auth, async (req, res) => {
    try {
        const lead = await Lead.findOneAndDelete({ id: req.params.id });
        if (!lead) return res.status(404).json({ error: 'Lead not found' });

        // Cascade delete associated deals
        await Deal.deleteMany({ leadId: req.params.id });

        res.json({ success: true, message: 'Lead and associated deals deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete lead', details: err.message });
    }
});

// PUT /api/deals/:id
router.put('/deals/:id', auth, async (req, res) => {
    try {
        const updatedDeal = await Deal.findOneAndUpdate(
            { id: req.params.id },
            { $set: req.body },
            { new: true }
        );
        if (!updatedDeal) return res.status(404).json({ error: 'Deal not found' });
        res.json({ success: true, data: updatedDeal });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update deal', details: err.message });
    }
});

// DELETE /api/deals/:id
router.delete('/deals/:id', auth, async (req, res) => {
    try {
        const deal = await Deal.findOneAndDelete({ id: req.params.id });
        if (!deal) return res.status(404).json({ error: 'Deal not found' });
        res.json({ success: true, message: 'Deal deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete deal', details: err.message });
    }
});

module.exports = router;
