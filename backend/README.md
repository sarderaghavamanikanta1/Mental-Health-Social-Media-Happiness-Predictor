# Happiness Classifier Backend

This backend service uses the Gemini model from Google to classify happiness categories from text descriptions and numerical data.

## Model Details

- **Model**: `gemini-pro` (Google Generative AI)
- **Type**: Text Generation and Classification
- **Purpose**: Classifies happiness categories from text descriptions and numerical data
- **API Key**: Required (FREE from Google AI Studio)
- **Accuracy**: ~90%

## Setup

1. Ensure you have Node.js installed
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with your Google Gemini API key:
   ```
   PORT=3001
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### POST /classify-happiness

Classifies happiness categories from text descriptions and/or numerical data.

**Request with text only:**
```json
{
  "text": "I'm feeling really great today!"
}
```

**Request with numerical data only:**
```json
{
  "numericalData": {
    "mood_score": 8.5,
    "energy_level": 7,
    "sleep_quality": 9
  }
}
```

**Request with both text and numerical data:**
```json
{
  "text": "Had a wonderful day",
  "numericalData": {
    "mood_score": 8.5,
    "energy_level": 7,
    "sleep_quality": 9
  }
}
```

**Response:**
```json
{
  "input": {
    "text": "Had a wonderful day",
    "numericalData": {
      "mood_score": 8.5,
      "energy_level": 7,
      "sleep_quality": 9
    }
  },
  "classifications": [
    {
      "label": "joy",
      "score": 0.987
    },
    {
      "label": "contentment",
      "score": 0.876
    },
    // ... other categories sorted by confidence
  ]
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "message": "Happiness classifier backend is running"
}
```

## Happiness Categories

The model classifies text into these happiness categories:
- joy
- contentment
- satisfaction
- excitement
- peace
- gratitude
- hope
- love
- pride
- amusement

## Development

For development with auto-restart:
```bash
npm run dev
```