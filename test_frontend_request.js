// Test script to simulate a proper frontend request
const testData = {
  Gender: "Female",
  Age: "25",
  ScreenTime: "4.5",
  SleepQuality: "8",
  StressLevel: "5",
  DaysWithoutSocialMedia: "2",
  ExerciseFreq: "3",
  PlatformUsed: "Instagram",
  customText: "Feeling great today after a good workout!"
};

console.log("Sending test data:");
console.log(JSON.stringify(testData, null, 2));

// Simulate what the frontend should send
const requestData = {
  Gender: testData.Gender || undefined,
  Age: testData.Age ? parseInt(testData.Age) : undefined,
  'Daily_Screen_Time(hrs)': testData.ScreenTime ? parseFloat(testData.ScreenTime) : undefined,
  'Sleep_Quality(1-10)': testData.SleepQuality ? parseInt(testData.SleepQuality) : undefined,
  'Stress_Level(1-10)': testData.StressLevel ? parseInt(testData.StressLevel) : undefined,
  Days_Without_Social_Media: testData.DaysWithoutSocialMedia ? parseInt(testData.DaysWithoutSocialMedia) : undefined,
  'Exercise_Frequency(week)': testData.ExerciseFreq ? parseInt(testData.ExerciseFreq) : undefined,
  Social_Media_Platform: testData.PlatformUsed || undefined,
  customText: testData.customText || undefined
};

// Remove undefined values
const filteredRequestData = Object.fromEntries(
  Object.entries(requestData).filter(([_, value]) => value !== undefined)
);

console.log("\nFiltered request data:");
console.log(JSON.stringify(filteredRequestData, null, 2));