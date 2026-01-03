const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Simple test endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Minimal server is running' });
});

// Simple prediction endpoint
app.post('/predict-happiness', (req, res) => {
  res.json({ happinessScore: 7.5, message: 'Test prediction' });
});

app.listen(PORT, () => {
  console.log(`Minimal server listening on port ${PORT}`);
});