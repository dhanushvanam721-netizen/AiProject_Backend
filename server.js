const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Connect to Local/Cloud MongoDB Instances
mongoose.connect('mongodb://127.0.0.1:27017/auramed_db')
    .then(() => console.log('🛡️ AuraMed Enterprise MongoDB Cluster Connected Successfully'))
    .catch(err => console.error('MongoDB initial connection error:', err));

// 2. Define Schema Model for Clinical Diagnostics Metrics Audit Logs
const ConsultationLogSchema = new mongoose.Schema({
    patientInput: String,
    agentOutput: String,
    agentWorkflowSteps: [String],
    bookingStatus: String,
    createdAt: { type: Date, default: Date.now }
});
const ConsultationLog = mongoose.model('ConsultationLog', ConsultationLogSchema);

// 3. Orchestration API Route Endpoint Intersecting Front-End View to LangGraph Backend
app.post('/api/consult', async (req, res) => {
    try {
        const { message } = req.body;

        // Forward payload downstream directly to Python Agentic Framework Engine
        const engineResponse = await axios.post('http://localhost:8000/api/predict-and-book', { message });
        
        const { response, logs, status } = engineResponse.data;

        // Persist structured logs asynchronously into MongoDB instance database context
        const savedRecord = new ConsultationLog({
            patientInput: message,
            agentOutput: response,
            agentWorkflowSteps: logs,
            bookingStatus: status
        });
        await savedRecord.save();

        // Return unified telemetry response model packet block safely back to React View Client
        return res.status(200).json({
            success: true,
            reply: response,
            traceTree: logs,
            status: status
        });

    } catch (error) {
        console.error("Orchestration pipeline execution error:", error.message);
        return res.status(500).json({ 
            success: false, 
            error: "Internal Gateway Node communication crash connecting to runtime agent models." 
        });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 MERN Gatekeeper Orchestration Hub running active on Port ${PORT}`));