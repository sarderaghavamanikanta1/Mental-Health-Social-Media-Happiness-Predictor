require('dotenv').config();

// Test Hugging Face model access with direct HTTP request
async function testHFDirect() {
  try {
    console.log('Testing direct Hugging Face model access...');
    
    const testInput = "The user is 25 years old, female, gets 8 hours of sleep, exercises 4 times a week, and feels great after a workout.";
    
    // Try different endpoint formats
    const endpoints = [
      'https://router.huggingface.co/models/facebook/bart-large-mnli',
      'https://api-inference.huggingface.co/models/facebook/bart-large-mnli'
    ];
    
    for (const endpoint of endpoints) {
      console.log(`\nTrying endpoint: ${endpoint}`);
      
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            inputs: testInput,
            parameters: {
              candidate_labels: ['very happy', 'happy', 'neutral', 'unhappy', 'very unhappy']
            }
          })
        });
        
        console.log(`Status: ${response.status}`);
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Success with endpoint:', endpoint);
          console.log('Data:', JSON.stringify(data, null, 2));
          return; // Exit if successful
        } else {
          try {
            const errorData = await response.json();
            console.log('Error data:', JSON.stringify(errorData, null, 2));
          } catch (parseError) {
            const errorText = await response.text();
            console.log('Error text:', errorText);
          }
        }
      } catch (error) {
        console.log(`Error with endpoint ${endpoint}:`, error.message);
      }
    }
    
    console.log('\n❌ All endpoints failed');
    
  } catch (error) {
    console.error('Error in test:', error.message);
  }
}

testHFDirect();