/**
 * Test script for the happiness classifier API
 * Demonstrates how to send both text and numerical data
 */

// Test data examples
const testData = [
  // Text only
  {
    text: "I'm feeling really great today! Everything is going perfectly."
  },
  
  // Numerical data only
  {
    numericalData: {
      mood_score: 8.5,
      energy_level: 7,
      sleep_quality: 9,
      social_interactions: 6
    }
  },
  
  // Both text and numerical data
  {
    text: "Had an amazing day with friends",
    numericalData: {
      mood_score: 9.2,
      energy_level: 8,
      sleep_quality: 7,
      social_interactions: 10
    }
  },
  
  // Simple numerical value
  {
    numericalData: 7.5
  },
  
  // Array of numerical values
  {
    numericalData: [8, 7, 9, 6]
  }
];

// Function to test the API
async function testApi(data, index) {
  try {
    console.log(`\n--- Test Case ${index + 1} ---`);
    console.log('Input:', JSON.stringify(data, null, 2));
    
    const response = await fetch('http://localhost:3001/classify-happiness', {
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
  console.log('Testing Happiness Classifier API');
  console.log('================================');
  
  for (let i = 0; i < testData.length; i++) {
    await testApi(testData[i], i);
  }
  
  console.log('\n=== All tests completed ===');
}

// Run the tests
runTests();