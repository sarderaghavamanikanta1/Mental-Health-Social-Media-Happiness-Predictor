import { useState, useEffect } from "react";
import "./App.css";
import Happiness3DPieChart from './components/Happiness3DPieChart';

// Particle background component
function ParticleBackground() {
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.className = 'particles-background';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '-1'; // Ensure particles are behind content
    canvas.style.pointerEvents = 'none';
    document.querySelector('.app-container').appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;
    
    // Set canvas size
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Particle class
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
        this.color = `rgba(${Math.floor(Math.random() * 100 + 155)}, ${Math.floor(Math.random() * 100 + 155)}, 255, ${Math.random() * 0.5 + 0.2})`;
      }
      
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
        if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
      }
      
      draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    // Create particles
    function initParticles() {
      particles = [];
      const numberOfParticles = (canvas.width * canvas.height) / 9000;
      for (let i = 0; i < numberOfParticles; i++) {
        particles.push(new Particle());
      }
    }
    
    initParticles();
    
    // Animation loop
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      
      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(100, 150, 255, ${0.2 * (1 - distance/100)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      
      animationId = requestAnimationFrame(animate);
    }
    
    animate();
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, []);
  
  return null;
}

function App() {
  const [formData, setFormData] = useState({
    Gender: "",
    Age: "",
    ScreenTime: "",
    SleepQuality: "",
    StressLevel: "",
    DaysWithoutSocialMedia: "",
    ExerciseFreq: "",
    PlatformUsed: "",
    customText: "",
    HappinessIndex: null,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('form'); // 'form' or 'results'

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate that at least some data is provided
    const hasData = Object.values(formData).some(value => 
      value !== "" && value !== null && value !== undefined
    );

    if (!hasData) {
      alert("Please fill in at least one field before submitting.");
      return;
    }

    setIsSubmitting(true);
    setShowSuccess(false);
    
    try {
      // Prepare data for the backend
      const requestData = {
        Gender: formData.Gender || undefined,
        Age: formData.Age ? parseInt(formData.Age) : undefined,
        'Daily_Screen_Time(hrs)': formData.ScreenTime ? parseFloat(formData.ScreenTime) : undefined,
        'Sleep_Quality(1-10)': formData.SleepQuality ? parseInt(formData.SleepQuality) : undefined,
        'Stress_Level(1-10)': formData.StressLevel ? parseInt(formData.StressLevel) : undefined,
        Days_Without_Social_Media: formData.DaysWithoutSocialMedia ? parseInt(formData.DaysWithoutSocialMedia) : undefined,
        'Exercise_Frequency(week)': formData.ExerciseFreq ? parseInt(formData.ExerciseFreq) : undefined,
        Social_Media_Platform: formData.PlatformUsed || undefined,
        customText: formData.customText || undefined
      };

      // Remove undefined values
      const filteredRequestData = Object.fromEntries(
        Object.entries(requestData).filter(([_, v]) => v !== undefined)
      );

      const response = await fetch('/api/predict-happiness', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          numericalData: filteredRequestData
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Update form data with happiness index and other details
      setFormData(prev => ({
        ...prev,
        HappinessIndex: data.happinessIndex,
        modelDetails: data.modelDetails,
        inputSummary: data.inputSummary
      }));
      
      setShowSuccess(true);
      setActiveTab('results'); // Switch to results tab
      setTimeout(() => setShowSuccess(false), 3000);
      
    } catch (error) {
      console.error('Error:', error);
      alert(`An error occurred while predicting happiness: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Function to generate personalized recommendations
  const generateRecommendations = () => {
    if (formData.HappinessIndex === null) return [];
    
    const recommendations = [];
    const lowScore = formData.HappinessIndex < 6;
    const mediumScore = formData.HappinessIndex >= 6 && formData.HappinessIndex < 8;
    
    // Sleep quality recommendations
    if (formData.SleepQuality && formData.SleepQuality <= 5) {
      recommendations.push({
        title: "Improve Sleep Quality",
        tip: "Try to maintain a consistent sleep schedule and create a relaxing bedtime routine.",
        priority: "high"
      });
    }
    
    // Stress management recommendations
    if (formData.StressLevel && formData.StressLevel >= 7) {
      recommendations.push({
        title: "Manage Stress Levels",
        tip: "Consider practicing meditation, deep breathing exercises, or other relaxation techniques.",
        priority: "high"
      });
    }
    
    // Screen time recommendations
    if (formData.ScreenTime && formData.ScreenTime > 8) {
      recommendations.push({
        title: "Reduce Screen Time",
        tip: "Take regular breaks from screens and engage in offline activities.",
        priority: "medium"
      });
    }
    
    // Social media recommendations
    if (formData.DaysWithoutSocialMedia === 0) {
      recommendations.push({
        title: "Take Social Media Breaks",
        tip: "Consider taking occasional breaks from social media to reduce comparison and stress.",
        priority: "medium"
      });
    }
    
    // Exercise recommendations
    if (!formData.ExerciseFreq || formData.ExerciseFreq < 3) {
      recommendations.push({
        title: "Increase Physical Activity",
        tip: "Regular exercise can significantly boost mood and energy levels.",
        priority: "medium"
      });
    }
    
    // General recommendations based on happiness score
    if (lowScore) {
      recommendations.push({
        title: "Seek Support",
        tip: "Consider talking to friends, family, or a mental health professional about your feelings.",
        priority: "high"
      });
    } else if (mediumScore) {
      recommendations.push({
        title: "Maintain Positive Habits",
        tip: "Continue your good habits and look for small ways to enhance your daily joy.",
        priority: "medium"
      });
    } else {
      recommendations.push({
        title: "Share Your Positivity",
        tip: "Your positive energy can uplift others. Consider sharing your joy with friends and family.",
        priority: "low"
      });
    }
    
    return recommendations;
  };
  
  // Function to reset the form
  const resetForm = () => {
    setFormData({
      Gender: "",
      Age: "",
      ScreenTime: "",
      SleepQuality: "",
      StressLevel: "",
      DaysWithoutSocialMedia: "",
      ExerciseFreq: "",
      PlatformUsed: "",
      customText: "",
      HappinessIndex: null,
    });
    setActiveTab('form'); // Switch back to form tab
  };
  
  // Function to get happiness level description
  const getHappinessLevel = (score) => {
    if (score >= 9) return { level: "Excellent", emoji: "🎉", color: "#43e97b" };
    if (score >= 7) return { level: "Good", emoji: "😊", color: "#8BC34A" };
    if (score >= 5) return { level: "Okay", emoji: "🙂", color: "#FFEB3B" };
    if (score >= 3) return { level: "Not Great", emoji: "😟", color: "#FF9800" };
    return { level: "Poor", emoji: "😞", color: "#F44336" };
  };

  return (
    <div className="app-container">
      {/* Particles background effect */}
      <ParticleBackground />
      
      <div className="app-box glass card">
        <h1 className="title">Mental Health & Social Media Happiness Predictor</h1>
        
        {/* Tab navigation */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '20px',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={() => setActiveTab('form')}
            style={{
              padding: '10px 20px',
              background: activeTab === 'form' ? 'linear-gradient(90deg, var(--accent-1), var(--accent-4))' : 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '20px',
              color: 'white',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
          >
            Form
          </button>
          {formData.HappinessIndex !== null && (
            <button 
              onClick={() => setActiveTab('results')}
              style={{
                padding: '10px 20px',
                background: activeTab === 'results' ? 'linear-gradient(90deg, var(--accent-1), var(--accent-4))' : 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '20px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}
            >
              Results
            </button>
          )}
        </div>

        {/* Form Tab */}
        {activeTab === 'form' && (
          <form onSubmit={handleSubmit} className="form-box">
            <div className="form-two-col">
              <div className="form-left">
                {/* Gender */}
                <label>
                  Gender
                  <select
                    name="Gender"
                    className="select-custom"
                    value={formData.Gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select</option>
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </label>

                {/* Age */}
                <label>
                  Age
                  <input
                    type="number"
                    name="Age"
                    value={formData.Age}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </label>

                {/* Screen Time */}
                <label>
                  Daily Screen Time (hours): {formData.ScreenTime || 0}h
                  <input
                    type="range"
                    name="ScreenTime"
                    value={formData.ScreenTime || 0}
                    onChange={handleChange}
                    min="0"
                    max="24"
                    step="1"
                    required
                  />
                </label>

                {/* Sleep Quality */}
                <label>
                  Sleep Quality (1–10): {formData.SleepQuality || 1}
                  <input
                    type="range"
                    name="SleepQuality"
                    value={formData.SleepQuality || 1}
                    onChange={handleChange}
                    min="1"
                    max="10"
                    step="1"
                    required
                  />
                </label>
              </div>
              <div className="form-right">
                {/* Stress Level */}
                <label>
                  Stress Level (1–10): {formData.StressLevel || 1}
                  <input
                    type="range"
                    name="StressLevel"
                    value={formData.StressLevel || 1}
                    onChange={handleChange}
                    min="1"
                    max="10"
                    step="1"
                    required
                  />
                </label>

                {/* Days Without Social Media */}
                <label>
                  Days Without Social Media (per month)
                  <input
                    type="number"
                    name="DaysWithoutSocialMedia"
                    value={formData.DaysWithoutSocialMedia || ""}
                    onChange={handleChange}
                    min="0"
                    max="31"
                    required
                  />
                </label>

                {/* Exercise Frequency */}
                <label>
                  Exercise Frequency (per week): {formData.ExerciseFreq || 0}
                  <input
                    type="range"
                    name="ExerciseFreq"
                    value={formData.ExerciseFreq || 0}
                    onChange={handleChange}
                    min="0"
                    max="7"
                    step="1"
                    required
                  />
                </label>

                {/* Social Media Platform */}
                <label>
                  Primary Social Media Platform
                  <select
                    name="PlatformUsed"
                    className="select-custom"
                    value={formData.PlatformUsed || ""}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select</option>
                    <option>Instagram</option>
                    <option>LinkedIn</option>
                    <option>Facebook</option>
                    <option>YouTube</option>
                    <option>TikTok</option>
                  </select>
                </label>

                {/* Custom Text */}
                <label>
                  How are you feeling today? (Optional)
                  <textarea
                    name="customText"
                    className="textarea-custom"
                    value={formData.customText}
                    onChange={handleChange}
                    placeholder="Describe your current mood or any relevant details..."
                    rows="3"
                  />
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Predicting... 🤖' : 'Predict Happiness 🚀'}
            </button>
            
            {/* Reset Button */}
            <button type="button" className="submit-btn" onClick={resetForm} style={{marginTop: '10px', background: 'linear-gradient(90deg, #6c757d, #495057)'}}>
              Reset Form 🔄
            </button>
            
            {/* Success Message */}
            {showSuccess && (
              <div style={{
                marginTop: '15px',
                padding: '10px',
                background: 'rgba(67, 233, 123, 0.2)',
                borderRadius: '8px',
                textAlign: 'center',
                animation: 'fadeIn 0.5s ease-in-out'
              }}>
                Prediction successful! 🎉
              </div>
            )}
          </form>
        )}

        {/* Results Tab */}
        {activeTab === 'results' && formData.HappinessIndex !== null && (
          <div className="result">
            <h2>Your Predicted Happiness Score: 
              {formData.HappinessIndex >= 9 ? ' 🎉 Excellent!' : 
               formData.HappinessIndex >= 7 ? ' 😊 Good!' : 
               formData.HappinessIndex >= 5 ? ' 🙂 Okay' : 
               formData.HappinessIndex >= 3 ? ' 😟 Not Great' : ' 😞 Poor'}
            </h2>
            
            {/* Happiness meter visualization */}
            <div style={{
              margin: '20px 0',
              padding: '15px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
                <span>0</span>
                <span>10</span>
              </div>
              <div style={{
                height: '20px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${formData.HappinessIndex * 10}%`,
                  background: `linear-gradient(90deg, 
                    ${formData.HappinessIndex < 3 ? '#F44336' : 
                      formData.HappinessIndex < 5 ? '#FF9800' : 
                      formData.HappinessIndex < 7 ? '#FFEB3B' : 
                      formData.HappinessIndex < 9 ? '#8BC34A' : '#43e97b'})`,
                  borderRadius: '10px',
                  transition: 'width 1s ease-in-out'
                }}></div>
              </div>
              <div style={{
                textAlign: 'center',
                marginTop: '10px',
                fontSize: '1.2rem',
                fontWeight: '600'
              }}>
                {getHappinessLevel(formData.HappinessIndex).level} - {formData.HappinessIndex.toFixed(1)}/10
              </div>
            </div>
            
            <p className="index-value">{formData.HappinessIndex.toFixed(1)}/10</p>
            
            {/* 3D Pie Chart Visualization */}
            <div className="visualization-container">
              <h3>Your Happiness Score Visualization 📊</h3>
              <Happiness3DPieChart happinessScore={formData.HappinessIndex} />
              <div className="score-display">
                <div className="total-score">
                  <span className="score-label">Your Happiness Score:</span>
                  <span className="score-value">{formData.HappinessIndex.toFixed(1)}</span>
                  <span className="score-max">/10</span>
                </div>
              </div>
            </div>
            
            {/* Show reasoning if available - filter out technical error messages */}
            {formData.modelDetails?.reasoning && !formData.modelDetails.reasoning.includes('API error') && !formData.modelDetails.reasoning.includes('quota') && !formData.modelDetails.reasoning.includes('rate limits') && (
              <div className="reasoning-box">
                <h3>🧠 Analysis Reasoning:</h3>
                <p>{formData.modelDetails.reasoning}</p>
              </div>
            )}
            
            {/* Show model details */}
            <div className="score-info">
              <h3>📊 Model Insights:</h3>
              <ul>
                <li><strong>Gemini AI Prediction:</strong> {formData.modelDetails?.geminiPrediction || 'N/A'}/10</li>
                <li><strong>Dataset Pattern Prediction:</strong> {formData.modelDetails?.datasetPrediction || 'N/A'}/10</li>
                <li><strong>Python ML Model Prediction:</strong> {formData.modelDetails?.pythonModelPrediction || 'N/A'}/10</li>
                <li><strong>Confidence:</strong> {Math.round((formData.modelDetails?.confidence || 0) * 100)}%</li>
              </ul>
            </div>

            {/* Personalized Recommendations */}
            <div className="recommendations-container">
              <h3>💡 Personalized Recommendations</h3>
              <div className="recommendations-list">
                {generateRecommendations().map((rec, index) => (
                  <div key={index} className={`recommendation-item priority-${rec.priority}`}>
                    <h4>{rec.title}</h4>
                    <p>{rec.tip}</p>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Action buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '15px',
              marginTop: '30px',
              flexWrap: 'wrap'
            }}>
              <button 
                onClick={resetForm}
                className="submit-btn"
                style={{background: 'linear-gradient(90deg, #6c757d, #495057)'}}
              >
                New Prediction 🔄
              </button>
              <button 
                onClick={() => setActiveTab('form')}
                className="submit-btn"
              >
                Edit Form ✏️
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;