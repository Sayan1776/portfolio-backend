// A simple Express server for a portfolio with an editable JSON backend.
// This server serves both the static frontend files and the API for portfolio data.

// --- 1. IMPORTS AND SETUP ---
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'portfolio_data.json');

// --- 2. MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// Serve static files from the 'frontend' folder.
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// --- 3. SECURITY ---
const MASTER_PASSKEY = "YourSuperSecretPasskey123";

// --- 4. API ENDPOINTS ---

// GET endpoint to fetch all portfolio data.
app.get('/api/portfolio', (req, res) => {
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            console.error("Error reading data file:", err);
            return res.status(500).json({ message: "Error reading portfolio data." });
        }
        res.json(JSON.parse(data));
    });
});

// POST endpoint to update the portfolio data.
app.post('/api/update', (req, res) => {
    const { passkey, newData } = req.body;

    if (passkey !== MASTER_PASSKEY) {
        return res.status(401).json({ message: "Unauthorized: Invalid passkey." });
    }
    if (!newData) {
        return res.status(400).json({ message: "Bad Request: No new data provided." });
    }

    fs.writeFile(DATA_FILE, JSON.stringify(newData, null, 2), 'utf8', (err) => {
        if (err) {
            console.error("Error writing data file:", err);
            return res.status(500).json({ message: "Error saving portfolio data." });
        }
        console.log("✅ Portfolio data updated successfully.");
        res.status(200).json({ message: "Portfolio updated successfully!" });
    });
});

// --- 5. CATCH-ALL REMOVED ---
// The problematic app.get('/*', ...) line has been completely removed to prevent the crash.
// The express.static middleware above will handle serving index.html automatically.

// --- 6. SERVER STARTUP ---
app.listen(PORT, () => {
    console.log(`
=====================================================
✅ Server is running!
      Portfolio: http://localhost:${PORT}
=====================================================
🔒 Remember to change the MASTER_PASSKEY for security!
    `);
});

