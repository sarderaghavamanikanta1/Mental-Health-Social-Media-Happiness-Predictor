const { spawn } = require('child_process');
const path = require('path');

/**
 * Predict happiness index using the trained Python model
 * @param {Object} inputData - User input data
 * @returns {Promise<number>} Predicted happiness index
 */
async function predictWithPythonModel(inputData) {
  return new Promise((resolve, reject) => {
    // Prepare the input data as JSON
    const inputDataJson = JSON.stringify(inputData);
    
    // Spawn a Python process to run the prediction script
    const pythonProcess = spawn('python', [
      path.join(__dirname, 'predict_happiness.py')
    ]);
    
    let stdoutData = '';
    let stderrData = '';
    
    // Send input data to the Python script
    pythonProcess.stdin.write(inputDataJson);
    pythonProcess.stdin.end();
    
    // Collect output from the Python script
    pythonProcess.stdout.on('data', (data) => {
      stdoutData += data.toString();
    });
    
    // Collect errors from the Python script
    pythonProcess.stderr.on('data', (data) => {
      stderrData += data.toString();
    });
    
    // Handle process completion
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        try {
          const result = JSON.parse(stdoutData.trim());
          resolve(result.prediction);
        } catch (parseError) {
          reject(new Error(`Failed to parse Python output: ${parseError.message}. Output: ${stdoutData}`));
        }
      } else {
        reject(new Error(`Python script exited with code ${code}. Error: ${stderrData}`));
      }
    });
    
    // Handle process error
    pythonProcess.on('error', (error) => {
      reject(new Error(`Failed to start Python process: ${error.message}`));
    });
  });
}

module.exports = { predictWithPythonModel };