require('dotenv').config();

// Test different API formats
async function testAPIFormat() {
  try {
    console.log('Testing different API formats...');
    
    // Try the router endpoint without the /models prefix
    const response1 = await fetch('https://router.huggingface.co/facebook/bart-large-mnli', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: "I am feeling great today!",
        parameters: {
          candidate_labels: ["happy", "sad", "neutral"]
        }
      })
    });
    
    console.log('Router endpoint (without /models) status:', response1.status);
    
    if (response1.ok) {
      const data = await response1.json();
      console.log('Success with router endpoint (without /models):', JSON.stringify(data, null, 2));
      return;
    }
    
    // Try with the models prefix but different path structure
    const response2 = await fetch('https://router.huggingface.co/facebook/bart-large-mnli', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: "I am feeling great today!",
        parameters: {
          candidate_labels: ["happy", "sad", "neutral"]
        }
      })
    });
    
    console.log('Direct model endpoint status:', response2.status);
    
    if (response2.ok) {
      const data = await response2.json();
      console.log('Success with direct model endpoint:', JSON.stringify(data, null, 2));
      return;
    }
    
    console.log('All API formats failed');
  } catch (error) {
    console.error('Error testing API formats:', error.message);
  }
}

testAPIFormat();