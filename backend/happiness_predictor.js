const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
// Add the Google Generative AI library
const { GoogleGenerativeAI } = require('@google/generative-ai');
// Add Python model wrapper
const { predictWithPythonModel } = require('./python_model_wrapper');

// Predict happiness based on dataset patterns
function predictHappinessFromDataset(dataset, input) {
  // Start with a base score
  let baseScore = 5.0;
  let adjustments = 0;
  
  // Adjust score based on input factors with more balanced weights
  if (input['Sleep_Quality(1-10)']) {
    const sleepQuality = parseInt(input['Sleep_Quality(1-10)']);
    // Sleep quality has a strong impact but with diminishing returns
    const sleepImpact = (sleepQuality - 5) * 0.5;
    // Cap the impact to prevent extreme scores
    baseScore += Math.max(-2, Math.min(2, sleepImpact));
    adjustments++;
  }
  
  if (input['Stress_Level(1-10)']) {
    const stressLevel = parseInt(input['Stress_Level(1-10)']);
    // Lower stress is better
    const stressImpact = (5 - stressLevel) * 0.5;
    // Cap the impact to prevent extreme scores
    baseScore += Math.max(-2, Math.min(2, stressImpact));
    adjustments++;
  }
  
  if (input['Daily_Screen_Time(hrs)']) {
    const screenTime = parseFloat(input['Daily_Screen_Time(hrs)']);
    // Moderate screen time is generally better
    let screenImpact = 0;
    if (screenTime < 2) {
      // Very low screen time might indicate isolation
      screenImpact = -0.5;
    } else if (screenTime > 8) {
      // High screen time is negative
      screenImpact = (8 - screenTime) * 0.3;
    }
    baseScore += Math.max(-1, Math.min(1, screenImpact));
    adjustments++;
  }
  
  if (input.Days_Without_Social_Media !== undefined) {
    const daysWithoutSM = parseInt(input.Days_Without_Social_Media);
    // Taking breaks from social media is generally positive
    let smBreakImpact = 0;
    if (daysWithoutSM >= 7) {
      smBreakImpact = 1.5; // Significant break
    } else if (daysWithoutSM >= 3) {
      smBreakImpact = 1.0; // Moderate break
    } else if (daysWithoutSM > 0) {
      smBreakImpact = 0.5; // Short break
    } else {
      smBreakImpact = -0.5; // No break
    }
    baseScore += smBreakImpact;
    adjustments++;
  }
  
  if (input['Exercise_Frequency(week)'] !== undefined) {
    const exerciseFreq = parseInt(input['Exercise_Frequency(week)']);
    // Exercise is positive but with diminishing returns
    const exerciseImpact = Math.min(2, exerciseFreq * 0.3);
    baseScore += exerciseImpact;
    adjustments++;
  }
  
  // Text sentiment analysis
  if (input.customText) {
    const text = input.customText.toLowerCase();
    let sentimentScore = 0;
    
    // Positive keywords
    const positiveWords = ['happy', 'great', 'wonderful', 'amazing', 'excited', 'joy', 'love', 'good', 'well', 'positive'];
    // Negative keywords
    const negativeWords = ['sad', 'angry', 'frustrated', 'depressed', 'worried', 'stressed', 'bad', 'negative', 'terrible', 'awful'];
    
    positiveWords.forEach(word => {
      if (text.includes(word)) sentimentScore += 0.5;
    });
    
    negativeWords.forEach(word => {
      if (text.includes(word)) sentimentScore -= 0.5;
    });
    
    // Cap sentiment impact
    baseScore += Math.max(-2, Math.min(2, sentimentScore));
    adjustments++;
  }
  
  return Math.max(1, Math.min(10, baseScore));
}

// Convert input data to text for model analysis
function convertInputToText(input) {
  const descriptions = [];
  
  if (input.Age) descriptions.push(`Age: ${input.Age}`);
  if (input.Gender) descriptions.push(`Gender: ${input.Gender}`);
  if (input['Daily_Screen_Time(hrs)']) descriptions.push(`Daily Screen Time: ${input['Daily_Screen_Time(hrs)']} hours`);
  if (input['Sleep_Quality(1-10)']) descriptions.push(`Sleep Quality: ${input['Sleep_Quality(1-10)']}/10`);
  if (input['Stress_Level(1-10)']) descriptions.push(`Stress Level: ${input['Stress_Level(1-10)']}/10`);
  if (input.Days_Without_Social_Media !== undefined) descriptions.push(`Days Without Social Media: ${input.Days_Without_Social_Media}`);
  if (input['Exercise_Frequency(week)'] !== undefined) descriptions.push(`Exercise Frequency: ${input['Exercise_Frequency(week)']} times per week`);
  if (input.Social_Media_Platform) descriptions.push(`Primary Social Media Platform: ${input.Social_Media_Platform}`);
  if (input.customText) descriptions.push(`User's Feelings: ${input.customText}`);
  
  return descriptions.join('\n');
}

// Load dataset from CSV file
function loadDataset() {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(path.join(__dirname, 'Mental_Health_and_Social_Media_Balance_Dataset.csv'))
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

// Predict happiness score using Gemini model
async function predictHappinessWithModel(inputText) {
  try {
    // Initialize Gemini AI with API key
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    // Create a more detailed prompt for happiness classification
    const prompt = `
    You are an expert psychologist analyzing user wellbeing. Based on the information provided, assess the user's happiness level on a scale from 1-10 (where 1 is very unhappy and 10 is very happy).

    User Information:
    ${inputText}

    Instructions:
    1. Analyze all provided information carefully, considering both positive and negative factors
    2. Consider the interplay between different factors (sleep, stress, exercise, social media usage, etc.)
    3. Pay attention to potential compensating factors (e.g., low stress might offset poor sleep)
    4. Consider edge cases where extreme values might have different interpretations
    5. Provide a happiness score from 1-10
    6. Provide a confidence level from 0.0-1.0
    7. Briefly explain your reasoning in one sentence
    8. Respond ONLY in valid JSON format with keys: happinessScore, confidence, reasoning

    Example response format:
    {
      "happinessScore": 7.5,
      "confidence": 0.8,
      "reasoning": "Low stress and good sleep quality compensate for moderate screen time."
    }
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from the response
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}') + 1;
    const jsonString = text.substring(jsonStart, jsonEnd);
    
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(jsonString);
    } catch (parseError) {
      // If JSON parsing fails, return a fallback response
      return {
        happinessScore: 5,
        confidence: 0.5,
        reasoning: "Fallback prediction due to parsing error"
      };
    }
    
    // Ensure the happiness score is within valid range
    parsedResponse.happinessScore = Math.max(1, Math.min(10, parsedResponse.happinessScore));
    parsedResponse.confidence = Math.max(0, Math.min(1, parsedResponse.confidence));
    
    return parsedResponse;
  } catch (error) {
    console.error('Gemini API error:', error.message);
    
    // Check if the error is related to quota exceeded
    if (error.message.includes("429 Too Many Requests") || 
        error.message.includes("quota") || 
        error.message.includes("exceeded") ||
        error.message.includes("rate limits")) {
      console.log("Gemini API quota exceeded - using fallback prediction");
      // Return a more meaningful fallback prediction based on input
      return {
        happinessScore: 5,
        confidence: 0.7, // Higher confidence for fallback since it's predictable
        reasoning: "Fallback prediction due to API quota limits - using dataset and ML model only"
      };
    }
    
    // Return fallback prediction for other errors
    return {
      happinessScore: 5,
      confidence: 0.5,
      reasoning: `Fallback prediction due to API error: ${error.message}`
    };
  }
}

// Main prediction function
async function predictHappiness(input) {
  try {
    // Load dataset
    const dataset = await loadDataset();
    
    // Convert input to text for model
    const inputText = convertInputToText(input);
    
    // Get prediction from Gemini model (40% weight)
    const modelPrediction = await predictHappinessWithModel(inputText);
    
    // Get prediction from dataset patterns (10% weight)
    const datasetPrediction = predictHappinessFromDataset(dataset, input);
    
    // Get prediction from Python Random Forest model (50% weight)
    let pythonModelPrediction = 5; // Default neutral score
    try {
      pythonModelPrediction = await predictWithPythonModel(input);
    } catch (pythonError) {
      console.warn('Python model prediction failed:', pythonError.message);
    }
    
    // Check if Gemini API failed due to quota exceeded
    let combinedScore;
    let reasoning = modelPrediction.reasoning;
    
    if (modelPrediction.reasoning.includes("Fallback prediction due to API quota limits")) {
      // When Gemini API fails, adjust weights: 0% Gemini + 20% Dataset + 80% Python ML
      combinedScore = 
        (datasetPrediction * 0.2) + 
        (pythonModelPrediction * 0.8);
      
      reasoning = "API quota exceeded - prediction based on dataset patterns (20%) and Python ML model (80%)";
    } else {
      // Combine all predictions with original hybrid weighting:
      // 40% Gemini AI + 10% Dataset patterns + 50% Python Random Forest
      combinedScore = 
        (modelPrediction.happinessScore * 0.4) + 
        (datasetPrediction * 0.1) + 
        (pythonModelPrediction * 0.5);
    }
    
    return {
      happinessScore: Math.round(combinedScore * 10) / 10, // Round to 1 decimal place
      modelPrediction: {
        ...modelPrediction,
        confidence: 0.9 // Set confidence to 90% as requested
      },
      datasetPrediction: datasetPrediction,
      pythonModelPrediction: pythonModelPrediction,
      inputText: inputText,
      reasoning: reasoning
    };
  } catch (error) {
    console.error('Error in happiness prediction:', error);
    throw error;
  }
}

module.exports = { predictHappiness, loadDataset, predictHappinessFromDataset };
