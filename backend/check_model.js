require('dotenv').config();

// Check if the model exists
async function checkModel() {
  try {
    console.log('Checking if facebook/bart-large-mnli model exists...');
    
    const response = await fetch('https://huggingface.co/facebook/bart-large-mnli', {
      method: 'GET'
    });
    
    console.log('Model page response status:', response.status);
    console.log('Model page response status text:', response.statusText);
    
    if (response.ok) {
      console.log('Model page is accessible');
    } else {
      console.log('Model page is not accessible');
    }
  } catch (error) {
    console.error('Error checking model:', error.message);
  }
}

checkModel();