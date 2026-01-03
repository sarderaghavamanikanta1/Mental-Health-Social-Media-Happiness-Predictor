const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

console.log('Current directory:', __dirname);
console.log('Dataset file path:', path.join(__dirname, 'Mental_Health_and_Social_Media_Balance_Dataset.csv'));

// Check if file exists
const filePath = path.join(__dirname, 'Mental_Health_and_Social_Media_Balance_Dataset.csv');
console.log('File exists:', fs.existsSync(filePath));

if (fs.existsSync(filePath)) {
  console.log('Attempting to read file...');
  
  const results = [];
  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => {
      results.push(data);
      // Only process first few rows for testing
      if (results.length === 5) {
        console.log('First 5 rows:', results);
        process.exit(0);
      }
    })
    .on('end', () => {
      console.log('CSV parsing completed');
      console.log('Total rows:', results.length);
    })
    .on('error', (error) => {
      console.error('CSV parsing error:', error);
    });
} else {
  console.error('Dataset file not found!');
}