require('dotenv').config();

// Test with a simple model to verify API key works
async function testSimpleModel() {
  try {
    console.log('Testing with a simple model to verify API key...');
    
    // Try a simple text generation model
    const response = await fetch('https://router.huggingface.co/models/gpt2', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: "Hello, how are you?"
      })
    });
    
    console.log('Simple model test status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API key works! Simple model response:');
      console.log(JSON.stringify(data, null, 2));
    } else {
      try {
        const errorData = await response.json();
        console.log('❌ Simple model test failed:');
        console.log('Error:', errorData.error || 'Unknown error');
      } catch (parseError) {
        const errorText = await response.text();
        console.log('❌ Simple model test failed:');
        console.log('Error:', errorText || 'Unknown error');
      }
    }
  } catch (error) {
    console.error('Error testing simple model:', error.message);
  }
}

testSimpleModel();