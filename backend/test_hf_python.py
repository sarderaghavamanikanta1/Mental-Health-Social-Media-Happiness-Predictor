import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

# Load environment variables
load_dotenv()

# Get API key
api_key = os.getenv('HUGGINGFACE_API_KEY')

if not api_key:
    print("❌ Hugging Face API key not found in .env file")
    exit(1)

print("Testing facebook/bart-large-mnli model with Python client...")

try:
    # Initialize the client
    client = InferenceClient(
        model="facebook/bart-large-mnli",
        token=api_key
    )
    
    # Test input
    test_input = "The user is 25 years old, female, gets 8 hours of sleep, exercises 4 times a week, and feels great after a workout."
    
    # Perform zero-shot classification
    result = client.zero_shot_classification(
        text=test_input,
        labels=["very happy", "happy", "moderately happy", "slightly happy", "neutral", "slightly unhappy", "unhappy", "moderately unhappy", "very unhappy"]
    )
    
    print("✅ Model access successful!")
    print("Results:")
    for item in result:
        print(f"  {item['label']}: {item['score']:.4f}")
    
    # Find the highest scoring label
    best_match = max(result, key=lambda x: x['score'])
    print(f"\nPredicted Happiness Category: {best_match['label']}")
    print(f"Confidence: {best_match['score']:.4f}")
    
    # Convert to numerical score (1-10)
    label_to_score = {
        'very happy': 10,
        'happy': 9,
        'moderately happy': 8,
        'slightly happy': 7,
        'neutral': 6,
        'slightly unhappy': 5,
        'unhappy': 4,
        'moderately unhappy': 3,
        'very unhappy': 2
    }
    
    happiness_score = label_to_score.get(best_match['label'], 6)
    print(f"Numerical Happiness Score (1-10): {happiness_score}")
    
except Exception as e:
    print(f"❌ Error testing model: {str(e)}")