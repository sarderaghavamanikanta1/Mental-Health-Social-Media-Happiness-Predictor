require('dotenv').config();

// Test different endpoint structures for Hugging Face model access
async function testDifferentEndpoint() {
  try {
    console.log('Testing different endpoint structures...');
    
    const testInput = "The user is 25 years old, female, gets 8 hours of sleep, exercises 4 times a week, and feels great after a workout.";
    
    // Try different endpoint formats
    const endpoints = [
      'https://router.huggingface.co/facebook/bart-large-mnli',  // Without /models
      'https://api-inference.huggingface.co/models/facebook/bart-large-mnli',  // Old endpoint
      'https://huggingface.co/facebook/bart-large-mnli'  // Model page (won't work for inference)
    ];
    
    for (let i = 0; i < endpoints.length; i++) {
      const endpoint = endpoints[i];
      console.log(`\n${i + 1}. Trying endpoint: ${endpoint}`);
      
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
          console.log('✅ Success!');
          console.log('Data:', JSON.stringify(data, null, 2));
          return;
        } else {
          try {
            const errorData = await response.json();
            console.log('Error data:', JSON.stringify(errorData, null, 2));
          } catch (parseError) {
            const errorText = await response.text();
            console.log('Error text:', errorText.substring(0, 200) + '...'); // Limit output
          }
        }
      } catch (error) {
        console.log(`Error: ${error.message}`);
      }
    }
    
    console.log('\n❌ All endpoints failed');
    
  } catch (error) {
    console.error('Error in test:', error.message);
  }
}

testDifferentEndpoint();