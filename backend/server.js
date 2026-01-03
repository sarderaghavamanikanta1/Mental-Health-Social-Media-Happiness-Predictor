const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { predictHappiness } = require('./happiness_predictor');
// Add the Google Generative AI library
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Happiness classifier backend is running!' });
});

// Endpoint to classify happiness based on numerical and string inputs using hybrid approach
app.post('/predict-happiness', async (req, res) => {
  try {
    const { text, numericalData } = req.body;
    
    // Validate input - either text or numerical data is required
    if (!text && !numericalData) {
      return res.status(400).json({ error: 'Either text or numerical data is required' });
    }

    // Process numerical data if provided
    let processedInput = {};
    if (text) {
      processedInput.customText = text;
    }
    
    // Convert numerical data to descriptive text if provided
    if (numericalData) {
      // Handle different types of numerical data
      if (typeof numericalData === 'object') {
        processedInput = { ...processedInput, ...numericalData };
      } else {
        processedInput.numericalValue = numericalData;
      }
    }

    // Use hybrid approach for prediction
    try {
      const result = await predictHappiness(processedInput);
      
      res.json({
        happinessIndex: result.happinessScore,
        modelDetails: {
          geminiPrediction: result.modelPrediction.happinessScore,
          datasetPrediction: result.datasetPrediction,
          pythonModelPrediction: result.pythonModelPrediction,
          confidence: result.modelPrediction.confidence,
          reasoning: result.reasoning
        },
        inputSummary: result.inputText
      });
    } catch (modelError) {
      console.error('Model prediction error:', modelError);
      // Return a more user-friendly error message
      res.status(500).json({ 
        error: 'Failed to predict happiness index',
        details: 'There was an issue processing your request. Please try again later.'
      });
    }
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: 'There was an issue processing your request. Please try again later.'
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Happiness classifier backend listening on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});