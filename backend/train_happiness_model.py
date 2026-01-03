import pandas as pd
import numpy as np
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import Pipeline
from sklearn.metrics import r2_score, mean_squared_error
import joblib
import os

# 1. Load the dataset
print("Loading dataset...")
data = pd.read_csv("Mental_Health_and_Social_Media_Balance_Dataset.csv")

# Rename columns to match the expected format
data.rename(columns={
    'Daily_Screen_Time(hrs)': 'ScreenTime',
    'Sleep_Quality(1-10)': 'SleepQuality',
    'Stress_Level(1-10)': 'StressLevel',
    'Days_Without_Social_Media': 'DaysWithoutSM',
    'Exercise_Frequency(week)': 'ExerciseFrequency',
    'Social_Media_Platform': 'Platform',
    'Happiness_Index(1-10)': 'HappinessIndex'
}, inplace=True)

print("Dataset loaded successfully!")
print(f"Dataset shape: {data.shape}")
print(data.head())

# 2. Prepare features and target
print("\nPreparing features and target...")
X = data.drop(["HappinessIndex", "User_ID"], axis=1)
y = data["HappinessIndex"]

print("Features:")
print(X.columns.tolist())
print(f"Target variable: HappinessIndex")

# 3. Identify categorical and numeric columns
categorical_cols = X.select_dtypes(include=["object"]).columns
numeric_cols = X.select_dtypes(exclude=["object"]).columns

print(f"\nCategorical columns: {categorical_cols.tolist()}")
print(f"Numeric columns: {numeric_cols.tolist()}")

# 4. Create preprocessing pipeline
print("\nCreating preprocessing pipeline...")
preprocess = ColumnTransformer([
    ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_cols),
    ('num', 'passthrough', numeric_cols)
])

# 5. Split the data
print("Splitting data into train and test sets...")
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 6. Create and train the model
print("Training Random Forest Regression model...")
model = Pipeline(steps=[
    ('prep', preprocess),
    ('rf', RandomForestRegressor(n_estimators=200, random_state=42))
])

model.fit(X_train, y_train)

# 7. Evaluate the model
print("\nEvaluating model performance...")
pred = model.predict(X_test)

r2 = r2_score(y_test, pred)
rmse = np.sqrt(mean_squared_error(y_test, pred))

print(f"R² Score: {r2:.4f}")
print(f"RMSE: {rmse:.4f}")

# 8. Test with the specific case from the user
print("\nTesting with user's specific case:")
print("Female, 1hr screen time, age 25, sleep quality 1, stress level 1, 0 days without social media, Facebook")

new_person = pd.DataFrame([{
    "Age": 25,
    "Gender": "Female",
    "ScreenTime": 1.0,
    "SleepQuality": 1.0,
    "StressLevel": 1.0,
    "DaysWithoutSM": 0.0,
    "ExerciseFrequency": 0.0,  # Assuming no exercise data provided
    "Platform": "Facebook"
}])

prediction = model.predict(new_person)
print(f"Predicted Happiness Index: {round(prediction[0], 2)}")

# 9. Save the model
print("\nSaving the model...")
joblib.dump(model, "happiness_model.pkl")
print("Model saved as 'happiness_model.pkl'")

# 10. Feature importance
print("\nFeature Importance:")
# Get feature names after preprocessing
feature_names = (
    list(model.named_steps['prep'].named_transformers_['cat'].get_feature_names_out(categorical_cols)) +
    list(numeric_cols)
)

importances = model.named_steps['rf'].feature_importances_
feature_importance_df = pd.DataFrame({
    'feature': feature_names,
    'importance': importances
}).sort_values('importance', ascending=False)

print(feature_importance_df.head(10))

print("\nModel training and evaluation completed successfully!")