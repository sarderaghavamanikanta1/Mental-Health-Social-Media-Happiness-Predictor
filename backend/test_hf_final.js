require('dotenv').config();

// Test the Hugging Face Router API with the correct format
async function testHFFinal() {
  try {
    console.log('Testing Hugging Face Router API with facebook/bart-large-mnli...');
    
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
      console.log('Inference result:', JSON.stringify(data, null, 2));
    } else {
      const text = await response.text();
      console.log('Error response:', text);
    }
  } catch (error) {
    console.error('Error testing Hugging Face Router API:', error.message);
    console.error('Error stack:', error.stack);
  }
}

testHFFinal();