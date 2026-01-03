require('dotenv').config();

// Test the facebook/bart-large-mnli model directly
async function testBartModel() {
  try {
    console.log('Testing facebook/bart-large-mnli model...');
    
    const testInput = "The user is 25 years old, female, gets 8 hours of sleep, exercises 4 times a week, and feels great after a workout.";
    
    const response = await fetch('https://router.huggingface.co/models/facebook/bart-large-mnli', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: testInput,
        parameters: {
          candidate_labels: ['very happy', 'happy', 'moderately happy', 'slightly happy', 'neutral', 'slightly unhappy', 'unhappy', 'moderately unhappy', 'very unhappy']
        }
      })
    });
    
    console.log('Model Response Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Model access successful!');
      console.log('Labels:', data.labels);
      console.log('Scores:', data.scores);
      
      // Find the highest scoring label
      const maxScoreIndex = data.scores.indexOf(Math.max(...data.scores));
      const predictedLabel = data.labels[maxScoreIndex];
      const confidence = data.scores[maxScoreIndex];
      
      console.log('Predicted Happiness Category:', predictedLabel);
      console.log('Confidence:', confidence);
      
      // Convert to numerical score (1-10)
      const labelToScore = {
        'very happy': 10,
        'happy': 9,
        'moderately happy': 8,
        'slightly happy': 7,
        'neutral': 6,
        'slightly unhappy': 5,
        'unhappy': 4,
        'moderately unhappy': 3,
        'very unhappy': 2
      };
      
      const happinessScore = labelToScore[predictedLabel] || 6;
      console.log('Numerical Happiness Score (1-10):', happinessScore);
      
    } else {
      try {
        const errorData = await response.json();
        console.log('❌ Model access failed:');
        console.log('Error:', errorData.error || 'Unknown error');
      } catch (parseError) {
        const errorText = await response.text();
        console.log('❌ Model access failed:');
        console.log('Error:', errorText || 'Unknown error');
      }
    }
  } catch (error) {
    console.error('Error testing model:', error.message);
  }
}

testBartModel();