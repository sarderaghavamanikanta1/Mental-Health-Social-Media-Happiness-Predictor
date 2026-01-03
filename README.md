# Mental Health & Social Media Happiness Predictor

This application predicts happiness scores based on user input related to mental health and social media usage, using a dataset and the facebook/bart-large-mnli model from Hugging Face.

## Project Structure

- `backend/` - Node.js Express server with happiness prediction logic
- `frontend/` - React application for user interface
- `dataset.py` - Python script for data processing (if needed)

## Setup Instructions

1. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

3. **Set up environment variables:**
   - Create a `.env` file in the `backend/` directory
   - Add your Hugging Face API key:
     ```
     PORT=3001
     HUGGINGFACE_API_KEY=your_api_key_here
     ```

## Running the Application

### Option 1: Run frontend and backend separately

1. Start the backend server:
   ```bash
   cd backend
   npm start
   ```

2. In a new terminal, start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

### Option 2: Run both frontend and backend together

From the backend directory:
```bash
cd backend
npm run dev-all
```

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Fill in the form with your information:
   - Gender
   - Age
   - Daily Screen Time (hours)
   - Sleep Quality (1-10)
   - Stress Level (1-10)
   - Days Without Social Media
   - Exercise Frequency (times/week)
   - Social Media Platform
   - How you're feeling today (optional text)
3. Click "Predict" to get your happiness score

The application will display a happiness score between 1-10, where:
- 9-10: Very Happy
- 7-8: Happy
- 5-6: Neutral
- 3-4: Unhappy
- 1-2: Very Unhappy

## API Endpoints

### POST /predict-happiness

Predicts happiness score based on user input.

**Request:**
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

## How It Works

The happiness prediction combines two approaches:
1. **Dataset-based prediction**: Finds similar users in the dataset and calculates an average happiness score
2. **Model-based prediction**: Converts user input to text and uses the Hugging Face model to predict happiness

The final score is a weighted combination of both approaches (70% model-based, 30% dataset-based).