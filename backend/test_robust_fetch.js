require('dotenv').config();

// Test with robust error handling
async function testRobustFetch() {
  try {
    console.log('Testing with robust error handling...');
    
    const url = 'https://router.huggingface.co/models/facebook/bart-large-mnli';
    const headers = {
      'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
      'Content-Type': 'application/json'
    };
    const body = JSON.stringify({
      inputs: "The user is 25 years old, female, gets 8 hours of sleep, exercises 4 times a week, and feels great after a workout.",
      parameters: {
        candidate_labels: ['very happy', 'happy', 'neutral', 'unhappy', 'very unhappy']
      }
    });
    
    console.log('Making request to:', url);
    
    // Try with node-fetch options
    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: body,
      redirect: 'follow'
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', [...response.headers.entries()]);
    
    // Check if response is ok
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Success!');
      console.log('Data:', JSON.stringify(data, null, 2));
    } else {
      // Try to get error details
      const contentType = response.headers.get('content-type');
      console.log('Content-Type:', contentType);
      
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        console.log('❌ JSON Error:', JSON.stringify(errorData, null, 2));
      } else {
        const errorText = await response.text();
        console.log('❌ Text Error:', errorText);
      }
    }
  } catch (error) {
    console.error('❌ Network Error:', error.message);
    console.error('Error stack:', error.stack);
  }
}

testRobustFetch();