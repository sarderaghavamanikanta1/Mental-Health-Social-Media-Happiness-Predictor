// Test if fetch is available
console.log('Testing fetch API...');

if (typeof fetch === 'undefined') {
  console.log('Fetch is not available in this Node.js version');
  console.log('Node.js version:', process.version);
} else {
  console.log('Fetch is available');
}

// Test dotenv
require('dotenv').config();
console.log('Environment variables loaded');
console.log('PORT:', process.env.PORT);
console.log('HUGGINGFACE_API_KEY exists:', !!process.env.HUGGINGFACE_API_KEY);