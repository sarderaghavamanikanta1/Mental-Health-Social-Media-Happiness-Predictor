/**
 * Test script for the happiness prediction API
 * Demonstrates how to send user data for happiness prediction
 */

// Test data examples based on the dataset structure
const testData = [
  // Example 1: Complete user data
  {
    Age: 25,
    Gender: 'Female',
    'Daily_Screen_Time(hrs)': 4.5,
    'Sleep_Quality(1-10)': 8,
    'Stress_Level(1-10)': 3,
    Days_Without_Social_Media: 2,
    'Exercise_Frequency(week)': 4,
    Social_Media_Platform: 'Instagram',
    customText: 'Feeling great today after a good workout'
  },
  
  // Example 2: Partial user data
  {
    Age: 30,
    Gender: 'Male',
    'Sleep_Quality(1-10)': 6,
    'Stress_Level(1-10)': 7,
    customText: 'Having a stressful week at work'
  },
  
  // Example 3: Only custom text
  {
    customText: 'Just got promoted at work! Feeling on top of the world!'
  },
  
  // Example 4: Minimal data
  {
    Age: 22,
    'Daily_Screen_Time(hrs)': 6.0,
    Social_Media_Platform: 'TikTok'
  }
];

// Function to test the happiness prediction API
async function testHappinessPrediction(data, index) {
  try {
    console.log(`\n--- Test Case ${index + 1} ---`);
    console.log('Input:', JSON.stringify(data, null, 2));
    
    const response = await fetch('http://localhost:3001/predict-happiness', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const error = await response.text();
      console.error('Error:', error);
      return;
    }
    
    const result = await response.json();
    console.log('Result:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

// Run all tests
async function runTests() {
  console.log('Testing Happiness Prediction API');
  console.log('================================');
  
  for (let i = 0; i < testData.length; i++) {
    await testHappinessPrediction(testData[i], i);
  }
  
  console.log('\n=== All tests completed ===');
}

// Run the tests
runTests();