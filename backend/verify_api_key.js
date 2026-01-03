require('dotenv').config();

// Verify Hugging Face API key
async function verifyAPIKey() {
  try {
    console.log('Verifying Hugging Face API key...');
    
    // Test with a simple model that should work
    const response = await fetch('https://router.huggingface.co/models/google/flan-t5-small', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: "Translate to German: Hello, how are you?"
      })
    });
    
    console.log('API Key Verification Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API key is valid!');
      console.log('Sample response:', JSON.stringify(data, null, 2));
    } else {
      try {
        const errorData = await response.json();
        console.log('❌ API key verification failed:');
        console.log('Error:', errorData.error || 'Unknown error');
      } catch (parseError) {
        const errorText = await response.text();
        console.log('❌ API key verification failed:');
        console.log('Error:', errorText || 'Unknown error');
      }
    }
  } catch (error) {
    console.error('Error verifying API key:', error.message);
  }
}

verifyAPIKey();