require('dotenv').config();

// Test direct access to the facebook/bart-large-mnli model
async function testModelAccess() {
  try {
    console.log('Testing access to facebook/bart-large-mnli model...');
    
    const response = await fetch('https://router.huggingface.co/models/facebook/bart-large-mnli', {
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
    
    console.log('Response status:', response.status);
    console.log('Response status text:', response.statusText);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Model access successful!');
      console.log('Result:', JSON.stringify(data, null, 2));
    } else {
      const errorText = await response.text();
      console.log('Model access failed:');
      console.log('Error:', errorText);
    }
  } catch (error) {
    console.error('Error testing model access:', error.message);
  }
}

testModelAccess();