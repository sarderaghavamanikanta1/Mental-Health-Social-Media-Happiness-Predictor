const fs = require('fs');
require('dotenv').config();

// Test if the API key is properly loaded
console.log('Hugging Face API Key:', process.env.HUGGINGFACE_API_KEY ? 'Loaded' : 'Not found');
console.log('API Key value (first 5 chars):', process.env.HUGGINGFACE_API_KEY ? process.env.HUGGINGFACE_API_KEY.substring(0, 5) + '...' : 'N/A');

// Test the Hugging Face API with a simple request
async function testHFAPI() {
  try {
    console.log('Testing Hugging Face API...');
    
    const response = await fetch('https://router.huggingface.co/models/facebook/bart-large-mnli', {
      method: 'GET'
    });
    
    console.log('Response status:', response.status);
    console.log('Response status text:', response.statusText);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Model info:', JSON.stringify(data, null, 2));
    } else {
      const text = await response.text();
      console.log('Error response:', text);
    }
  } catch (error) {
    console.error('Error testing Hugging Face API:', error.message);
  }
}

testHFAPI();