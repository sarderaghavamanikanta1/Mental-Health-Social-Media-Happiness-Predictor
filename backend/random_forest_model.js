const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { RandomForestRegression } = require('ml-random-forest');

// Load and prepare the dataset for training
async function loadAndPrepareDataset() {
  const results = [];
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(path.join(__dirname, 'Mental_Health_and_Social_Media_Balance_Dataset.csv'))
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        try {
          // Prepare features and targets
          const features = [];
          const targets = [];
          
          results.forEach(row => {
            // Extract numerical features
            const featureVector = [
              parseFloat(row.Age) || 0,
              row.Gender === 'Female' ? 1 : 0, // Gender encoding: Female=1, Male=0
              parseFloat(row['Daily_Screen_Time(hrs)']) || 0,
              parseFloat(row['Sleep_Quality(1-10)']) || 0,
              parseFloat(row['Stress_Level(1-10)']) || 0,
              parseFloat(row.Days_Without_Social_Media) || 0,
              parseFloat(row['Exercise_Frequency(week)']) || 0
            ];
            
            features.push(featureVector);
            targets.push(parseFloat(row['Happiness_Index(1-10)']) || 5);
          });
          
          resolve({ features, targets });
        } catch (error) {
          reject(error);
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

// Train the Random Forest model
async function trainRandomForestModel() {
  try {
    const { features, targets } = await loadAndPrepareDataset();
    
    // Configure Random Forest parameters
    const options = {
      seed: 42,
      maxFeatures: 5,
      replacement: true,
      nEstimators: 100,
      treeOptions: undefined, // use default
      useSampleBagging: true
    };
    
    // Create and train the model
    const rf = new RandomForestRegression(options);
    rf.train(features, targets);
    
    return rf;
  } catch (error) {
    console.error('Error training Random Forest model:', error);
    throw error;
  }
}

// Predict happiness using Random Forest
function predictWithRandomForest(model, input) {
  try {
    // Convert input to feature vector
    const featureVector = [
      parseFloat(input.Age) || 0,
      input.Gender === 'Female' ? 1 : 0, // Gender encoding: Female=1, Male=0
      parseFloat(input['Daily_Screen_Time(hrs)']) || 0,
      parseFloat(input['Sleep_Quality(1-10)']) || 0,
      parseFloat(input['Stress_Level(1-10)']) || 0,
      parseFloat(input.Days_Without_Social_Media) || 0,
      parseFloat(input['Exercise_Frequency(week)']) || 0
    ];
    
    // Make prediction
    const prediction = model.predict([featureVector])[0];
    
    // Ensure prediction is within bounds
    return Math.max(1, Math.min(10, prediction));
  } catch (error) {
    console.error('Error predicting with Random Forest:', error);
    return 5; // Default neutral score
  }
}

module.exports = {
  trainRandomForestModel,
  predictWithRandomForest
};