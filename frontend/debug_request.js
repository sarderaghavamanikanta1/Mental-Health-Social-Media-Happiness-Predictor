// This is a simulation of what the frontend is sending
const requestData = {
  Gender: "",
  Age: "",
  ScreenTime: "",
  SleepQuality: "",
  StressLevel: "",
  DaysWithoutSocialMedia: "",
  ExerciseFreq: "",
  PlatformUsed: "",
  customText: ""
};

console.log("Request data being sent from frontend:");
console.log(JSON.stringify(requestData, null, 2));

// Check if the request data is empty
if (!requestData || Object.keys(requestData).length === 0) {
  console.log("Request data is empty!");
} else {
  console.log("Request data is not empty");
}

// Check if all fields are empty
const isEmpty = Object.values(requestData).every(value => value === "" || value === null || value === undefined);
console.log("All fields are empty:", isEmpty);