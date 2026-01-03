require('dotenv').config();

// Test the updated approach for Hugging Face model access
async function testUpdatedApproach() {
  try {
    console.log('Testing updated approach for Hugging Face model access...');
    
    const testInput = "The user is 25 years old, female, gets 8 hours of sleep, exercises 4 times a week, and feels great after a workout.";
    
    // Try the router endpoint first
    console.log('\n1. Trying router endpoint...');
    let response = await fetch('https://router.huggingface.co/models/facebook/bart-large-mnli', {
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
    
    console.log('Router endpoint status:', response.status);
    
    // If router endpoint fails, try the old endpoint
    if (!response.ok) {
      console.log('\n2. Router endpoint failed, trying fallback endpoint...');
      response = await fetch('https://api-inference.huggingface.co/models/facebook/bart-large-mnli', {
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
      
      console.log('Fallback endpoint status:', response.status);
    }
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Success!');
      console.log('Labels:', data.labels);
      console.log('Scores:', data.scores);
    } else {
      try {
        const errorData = await response.json();
        console.log('❌ Error:', errorData.error || 'Unknown error');
      } catch (parseError) {
        const errorText = await response.text();
        console.log('❌ Error:', errorText || 'Unknown error');
      }
    }
    
  } catch (error) {
    console.error('Error in test:', error.message);
  }
}

testUpdatedApproach();