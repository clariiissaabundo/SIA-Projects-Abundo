const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const PORT = 3000;
const PYTHON_URL = 'http://localhost:5001';
const LOG_FILE = path.join(__dirname, 'calculation_history.csv');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Initialize CSV file with headers if it doesn't exist
if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, 'timestamp,num1,num2,operation,result\n');
}

// Helper: log calculation to CSV
function logCalculation(num1, num2, operation, result) {
    const timestamp = new Date().toISOString();
    const line = `${timestamp},${num1},${num2},${operation},${result}\n`;
    const history = fs.readFileSync(LOG_FILE, 'utf8');
    if (history && !history.endsWith('\n')) {
        fs.appendFileSync(LOG_FILE, '\n');
    }
    fs.appendFileSync(LOG_FILE, line);
}

// Route 1: Simple test endpoint
app.get('/hello', (req, res) => {
    res.json({ message: 'Hello from Node.js Gateway!' });
});

// Route 2: Main integration endpoint
app.post('/api/calculate', async (req, res) => {
    console.log('Node.js received:', req.body);

    try {
        // Forward to Python
        const pythonResponse = await axios.post(`${PYTHON_URL}/calculate`, req.body);

        // ===== EXTENSION: Log calculation to CSV =====
        const { num1, num2, operation } = req.body;
        logCalculation(num1, num2, operation, pythonResponse.data.result);
        // =============================================

        // Enrich and return response
        res.json({
            gateway_message: 'Node.js successfully aggregated the data!',
            python_result: pythonResponse.data
        });
    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({
            error: 'Failed to reach Python service. Is it running on port 5001?'
        });
    }
});

// Route 3: System status check
app.get('/api/status', async (req, res) => {
    try {
        const ping = await axios.get(`${PYTHON_URL}/ping`);
        res.json({
            gateway: 'Node.js is running',
            python: ping.data
        });
    } catch (error) {
        res.status(500).json({
            gateway: 'Node.js is running',
            python: 'Python is NOT reachable'
        });
    }
});

// Route 4: Serve the HTML UI
app.get('/', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// Route 5: Get calculation history from CSV
app.get('/api/history', (req, res) => {
    try {
        if (!fs.existsSync(LOG_FILE)) {
            return res.json({ history: [] });
        }
        const content = fs.readFileSync(LOG_FILE, 'utf8');
        const lines = content.trim().split('\n').slice(1); // skip header
        const history = lines
            .filter(line => line.trim())
            .map(line => {
                const [timestamp, num1, num2, operation, result] = line.split(',');
                return {
                    timestamp,
                    num1: parseFloat(num1),
                    num2: parseFloat(num2),
                    operation,
                    result
                };
            })
            .reverse(); // newest first
        res.json({ history });
    } catch (error) {
        res.status(500).json({ error: 'Failed to read history' });
    }
});

app.delete('/api/history', (req, res) => {
    try {
        fs.writeFileSync(LOG_FILE, 'timestamp,num1,num2,operation,result\n');
        res.json({ message: 'Calculation history cleared.' });
    } catch (error) {
        console.error('Failed to clear history:', error.message);
        res.status(500).json({ error: 'Failed to clear history' });
    }
});

app.delete('/api/history/:timestamp', (req, res) => {
    try {
        const lines = fs.readFileSync(LOG_FILE, 'utf8').split(/\r?\n/);
        const matchingIndex = lines.findIndex((line, index) =>
            index > 0 && line.startsWith(`${req.params.timestamp},`)
        );

        if (matchingIndex === -1) {
            return res.status(404).json({ error: 'Calculation not found' });
        }

        lines.splice(matchingIndex, 1);
        const remainingLines = lines.filter((line, index) => index === 0 || line.trim());
        fs.writeFileSync(LOG_FILE, `${remainingLines.join('\n')}\n`);
        res.json({ message: 'Calculation deleted.' });
    } catch (error) {
        console.error('Failed to delete calculation:', error.message);
        res.status(500).json({ error: 'Failed to delete calculation' });
    }
});

app.listen(PORT, () => {
    console.log(`Node.js Gateway: http://localhost:${PORT}`);
    console.log(`Python URL: ${PYTHON_URL}`);
});