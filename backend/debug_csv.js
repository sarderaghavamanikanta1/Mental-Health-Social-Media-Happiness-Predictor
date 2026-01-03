const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

function loadDataset() {
  return new Promise((resolve, reject) => {
    const results = [];
    const filePath = path.join(__dirname, 'Mental_Health_and_Social_Media_Balance_Dataset.csv');
    
    console.log('Attempting to read file:', filePath);
    
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        console.log('Successfully loaded dataset with', results.length, 'records');
        resolve(results);
      })
      .on('error', (error) => {
        console.error('Error loading dataset:', error);
        reject(error);
      });
  });
}

loadDataset().then(() => {
  console.log('CSV loading test completed successfully');
}).catch((error) => {
  console.error('CSV loading test failed:', error);
});