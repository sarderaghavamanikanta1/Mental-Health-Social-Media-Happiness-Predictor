const { predictHappiness } = require('./happiness_predictor');

async function testBackend() {
  try {
    console.log('Testing happiness prediction...');
    
    // Test data
    const testData = {
      Gender: "Female",
      Age: 25,
      "Daily_Screen_Time(hrs)": 4.5,
      "Sleep_Quality(1-10)": 8,
      "Stress_Level(1-10)": 5,
      Days_Without_Social_Media: 2,
      "Exercise_Frequency(week)": 3,
      Social_Media_Platform: "Instagram",
      customText: "Feeling great today after a good workout!"
    };
    
    const result = await predictHappiness(testData);
    console.log('Prediction result:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testBackend();