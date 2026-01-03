const { predictHappiness } = require('./happiness_predictor');

// Test data
const testData = {
  Age: 25,
  Gender: 'Female',
  'Daily_Screen_Time(hrs)': 4.5,
  'Sleep_Quality(1-10)': 8,
  'Stress_Level(1-10)': 3,
  Days_Without_Social_Media: 2,
  'Exercise_Frequency(week)': 4,
  Social_Media_Platform: 'Instagram',
  customText: 'Feeling great today after a good workout'
};

async function runTest() {
  console.log('Starting happiness prediction test...');
  console.log('Test data:', JSON.stringify(testData, null, 2));
  
  try {
    console.log('Calling predictHappiness function...');
    const result = await predictHappiness(testData);
    console.log('Prediction result:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Error in happiness prediction:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
  }
}

runTest();