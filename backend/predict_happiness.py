import sys
import json
import joblib
import pandas as pd

def predict_happiness(input_data):
    """
    Predict happiness index using the trained model
    
    Args:
        input_data (dict): Dictionary containing user input data
        
    Returns:
        float: Predicted happiness index
    """
    # Load the trained model
    model = joblib.load('happiness_model.pkl')
    
    # Convert input data to DataFrame
    # Handle missing fields by setting default values
    data = {
        'Age': input_data.get('Age', 25),
        'Gender': input_data.get('Gender', 'Female'),
        'ScreenTime': input_data.get('Daily_Screen_Time(hrs)', input_data.get('ScreenTime', 1.0)),
        'SleepQuality': input_data.get('Sleep_Quality(1-10)', input_data.get('SleepQuality', 1.0)),
        'StressLevel': input_data.get('Stress_Level(1-10)', input_data.get('StressLevel', 1.0)),
        'DaysWithoutSM': input_data.get('Days_Without_Social_Media', input_data.get('DaysWithoutSM', 0.0)),
        'ExerciseFrequency': input_data.get('Exercise_Frequency(week)', input_data.get('ExerciseFrequency', 0.0)),
        'Platform': input_data.get('Social_Media_Platform', input_data.get('Platform', 'Facebook'))
    }
    
    # Create DataFrame
    df = pd.DataFrame([data])
    
    # Make prediction
    prediction = model.predict(df)[0]
    
    return prediction

if __name__ == "__main__":
    try:
        # Read input data from stdin
        input_json = sys.stdin.read()
        input_data = json.loads(input_json)
        
        # Make prediction
        prediction = predict_happiness(input_data)
        
        # Output result as JSON
        result = {
            "prediction": round(float(prediction), 2)
        }
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            "error": str(e)
        }
        print(json.dumps(error_result))
        sys.exit(1)