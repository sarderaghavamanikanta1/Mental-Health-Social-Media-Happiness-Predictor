# Happiness Prediction API

This API predicts happiness scores based on user input and the Mental Health and Social Media Balance Dataset, using the facebook/bart-large-mnli model from Hugging Face.

## How It Works

The happiness prediction combines two approaches:
1. **Dataset-based prediction**: Finds similar users in the dataset and calculates an average happiness score
2. **Model-based prediction**: Converts user input to text and uses the Hugging Face model to predict happiness

The final score is a weighted combination of both approaches (70% model-based, 30% dataset-based).

## API Endpoint

### POST /predict-happiness

Predicts happiness score based on user input data.

**Request Body:**
```json
{
  "Age": 25,
  "Gender": "Female",
  "Daily_Screen_Time(hrs)": 4.5,
  "Sleep_Quality(1-10)": 8,
  "Stress_Level(1-10)": 3,
  "Days_Without_Social_Media": 2,
  "Exercise_Frequency(week)": 4,
  "Social_Media_Platform": "Instagram",
  "customText": "Feeling great today after a good workout"
}
```

**All fields are optional.** You can provide any combination of the above fields.

**Response:**
```json
{
  "happinessScore": 8.2,
  "modelPrediction": {
    "happinessScore": 9.0,
    "confidence": 0.85,
    "predictedLabel": "happy",
    "inputText": "Age: 25. Gender: Female. Daily screen time: 4.5 hours. Sleep quality: 8/10. Stress level: 3/10. Days without social media: 2. Exercise frequency: 4 times per week. Social media platform: Instagram. Feeling great today after a good workout"
  },
  "datasetPrediction": 7.5,
  "inputText": "Age: 25. Gender: Female. Daily screen time: 4.5 hours. Sleep quality: 8/10. Stress level: 3/10. Days without social media: 2. Exercise frequency: 4 times per week. Social media platform: Instagram. Feeling great today after a good workout"
}
```

## Field Descriptions

| Field | Description |
|-------|-------------|
| Age | User's age in years |
| Gender | User's gender (Male, Female, Other) |
| Daily_Screen_Time(hrs) | Hours spent on screens daily |
| Sleep_Quality(1-10) | Sleep quality rating from 1-10 |
| Stress_Level(1-10) | Stress level rating from 1-10 |
| Days_Without_Social_Media | Number of days without social media |
| Exercise_Frequency(week) | Number of times exercised per week |
| Social_Media_Platform | Primary social media platform used |
| customText | Any additional text describing the user's feelings or situation |

## Testing

To test the happiness prediction API:

1. Make sure the backend server is running:
   ```bash
   npm start
   ```

2. Run the test script:
   ```bash
   npm run test-happiness
   ```

## Happiness Score Interpretation

The happiness score ranges from 1-10:
- 9-10: Very Happy
- 7-8: Happy
- 5-6: Neutral
- 3-4: Unhappy
- 1-2: Very Unhappy