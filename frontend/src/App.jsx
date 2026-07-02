import React, { useState } from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import './App.css'; 

function App() {
  // --- STATE MANAGEMENT ---
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);

  // --- HANDLERS ---
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    const fileInput = document.getElementById('resume-upload');
    if (fileInput) fileInput.value = '';
  };

  const handleAnalyze = async () => {
    if (!file && !resumeText) {
      alert("Please upload a resume PDF or paste your resume text.");
      return;
    }
    if (!jobDescription) {
      alert("Please paste a target job description.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    if (file) {
      formData.append("file", file);
    }
    formData.append("resume_text", resumeText);
    formData.append("job_description", jobDescription);

    try {
      // 🌟 FIXED: Routed to correct live API path on Render to resolve 404/Network drop issues
      const response = await fetch("https://smarthire-ai-9m5g.onrender.com/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const data = await response.json();
      setAnalysisData(data);
    } catch (error) {
      console.error("Analysis Error:", error);
      alert("Network connection drop or analysis processing failed. Verify your backend logs if it continues.");
    } finally {
      setLoading(false);
    }
  };

  // --- DATA TRANSFORMATIONS WITH OPTIONAL CHAINING ---
  const getRadarData = () => {
    if (!analysisData) return [];
    // 🌟 SAFE: Prevents crashes if missing_keywords array is missing from payload
    const missingKeywordsCount = analysisData.missing_keywords?.length || 0;
    return [
      { subject: 'Skills Match', score: analysisData.match_score || 0, fullMark: 100 },
      { subject: 'Experience Alignment', score: (analysisData.match_score > 20 ? analysisData.match_score - 10 : 30), fullMark: 100 },
      { subject: 'Keyword Presence', score: Math.max(0, 100 - (missingKeywordsCount * 10)), fullMark: 100 },
      { subject: 'Role Relevancy', score: analysisData.match_score || 0, fullMark: 100 },
    ];
  };

  const getBarData = () => {
    if (!analysisData) return [];
    // 🌟 SAFE: Prevents crashes if missing_keywords array is missing from payload
    const missingKeywordsCount = analysisData.missing_keywords?.length || 0;
    return [
      { name: 'Core Match Score', Score: analysisData.match_score || 0 },
      { name: 'Missing Keywords Penalty', Penalty: missingKeywordsCount * 5 || 0 }
    ];
  };

  return (
    <div className="app-container" style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header Banner */}
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>🎯 SmartHire AI</h1>
        <p className="no-print" style={{ color: '#555' }}>Instantly compare resumes against job descriptions with intelligent analytics.</p>
      </header>

      {/* --- INPUT CONTROLS SECTION --- */}
      <section className="input-section" style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '30px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        
        {/* File Uploader */}
        <div style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center', borderRadius: '6px', background: '#fff', marginBottom: '20px' }}>
          <label htmlFor="resume-upload" style={{ cursor: 'pointer', color: '#0066cc', fontWeight: 'bold' }}>
            📁 Click to Upload Resume Document (.pdf)
          </label>
          <input 
            type="file" 
            id="resume-upload" 
            accept=".pdf" 
            onChange={handleFileChange} 
            style={{ display: 'none' }}
          />
          {file && (
            <div style={{ marginTop: '10px', color: 'green', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
              ✓ Selected: {file.name}
              <button onClick={handleRemoveFile} style={{ background: '#ff4d4d', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer' }}>Remove File</button>
            </div>
          )}
        </div>

        {/* Text Area Dual Columns */}
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          
          {/* Left Input: Paste Resume Text */}
          <div style={{ flex: '1', minWidth: '300px' }}>
            <h3 style={{ marginBottom: '8px' }}>📋 Paste Resume Text</h3>
            <textarea
              style={{ width: '100%', height: '150px', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your raw resume text copy directly here..."
            />
            <p style={{ color: '#777', fontSize: '12px', marginTop: '4px', fontStyle: 'italic' }}>
              *Note: This text area is completely optional if you already uploaded a PDF document above.
            </p>
          </div>

          {/* Right Input: Job Description */}
          <div style={{ flex: '1', minWidth: '300px' }}>
            <h3 style={{ marginBottom: '8px' }}>💼 Job Description</h3>
            <textarea
              style={{ width: '100%', height: '150px', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description requirements here..."
            />
          </div>

        </div>

        {/* Analysis Trigger Button */}
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button 
            onClick={handleAnalyze} 
            disabled={loading}
            style={{ padding: '12px 30px', background: '#0066cc', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', width: '100%', maxWidth: '400px' }}
          >
            {loading ? "🔄 Processing via Gemini Engine..." : "🚀 Analyze Job Match"}
          </button>
        </div>

      </section>

      {/* --- ANALYTICS DASHBOARD SECTION --- */}
      {analysisData && (
        <section className="results-section" style={{ borderTop: '2px solid #eee', paddingTop: '20px' }}>
          
          <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>📊 Match Score Analytics</h2>

          {/* Score Metric Badges */}
          <div style={{ display: 'flex', justifyContent: 'space-around', gap: '20px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <div style={{ textAlign: 'center', padding: '20px', background: '#e6f2ff', borderRadius: '8px', minWidth: '200px' }}>
              <span style={{ fontSize: '14px', color: '#555', textTransform: 'uppercase', fontWeight: 'bold' }}>Overall Match Score</span>
              <h2 style={{ fontSize: '48px', color: '#0066cc', margin: '5px 0' }}>{analysisData.match_score || 0}%</h2>
            </div>
          </div>

          {/* Visual Charts Grid */}
          <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', marginTop: '30px' }}>
            
            {/* Radar Strength Layout Container */}
            <div style={{ flex: '1', minWidth: '350px', background: '#fff', padding: '15px', borderRadius: '8px', border: '1px solid #eaeaea' }}>
              <h4 style={{ textAlign: 'center', color: '#555' }}>Profile Strength Map</h4>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={getRadarData()}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar name="Candidate Profile" dataKey="score" stroke="#0066cc" fill="#0066cc" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar Breakdown Layout Container */}
            <div style={{ flex: '1', minWidth: '350px', background: '#fff', padding: '15px', borderRadius: '8px', border: '1px solid #eaeaea' }}>
              <h4 style={{ textAlign: 'center', color: '#555' }}>📈 Skills Breakdown</h4>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={getBarData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Score" fill="#4caf50" />
                    <Bar dataKey="Penalty" fill="#f44336" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Missing Keywords Extraction Insights Card */}
          {analysisData.missing_keywords && analysisData.missing_keywords.length > 0 && (
            <div style={{ marginTop: '30px', background: '#fff9e6', borderLeft: '5px solid #ffcc00', padding: '20px', borderRadius: '4px' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#8a6d3b' }}>⚠️ Key Skills to Add</h3>
              <p style={{ margin: '0 0 15px 0', color: '#555' }}>Our AI scan detected that adding these specific keywords from the job description could significantly improve your resume's search visibility:</p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {analysisData.missing_keywords.map((keyword, index) => (
                  <span key={index} style={{ background: '#fff', border: '1px solid #ffcc00', padding: '5px 12px', borderRadius: '20px', fontSize: '14px', color: '#66512c', fontWeight: '500' }}>
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actionable Download PDF Report Button */}
          <div className="no-print" style={{ textAlign: 'center', marginTop: '40px', marginBottom: '40px' }}>
            <button 
              onClick={() => window.print()} 
              style={{ padding: '12px 25px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
            >
              📥 Download / Save Match Report
            </button>
          </div>

        </section>
      )}

    </div>
  );
}

export default App;