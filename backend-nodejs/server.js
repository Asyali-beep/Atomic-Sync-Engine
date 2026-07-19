const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const DB_FILE = 'database.json';

if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

app.post('/sync', (req, res) => {
    const { sync_batch } = req.body;

    if (!sync_batch || !Array.isArray(sync_batch)) {
        return res.status(400).json({ status: 'error', message: 'Invalid payload' });
    }

    const currentData = JSON.parse(fs.readFileSync(DB_FILE));
    
    sync_batch.forEach(item => {
        currentData.push({
            id: item.id,
            action: item.action,
            payload: item.payload,
            server_timestamp: Date.now()
        });
    });

    fs.writeFileSync(DB_FILE, JSON.stringify(currentData, null, 2));

    res.json({ status: 'success', processed: sync_batch.length });
});

app.listen(3000, () => {
    console.log('Node.js Atomic-Sync listening on port 3000');
});