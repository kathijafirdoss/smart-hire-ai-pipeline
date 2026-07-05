import React, { useState } from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import './App.css'; 

function App() {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false); // Tracks file compilation state
  const [analysisData, setAnalysisData] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleRemoveFile = () => {
    setFile(null);
    const fileInput = document.getElementById('resume-upload');
    if (fileInput) fileInput.value = '';
  };

  const handleAnalyze = async () => {
    if (!file && !resumeText) return alert("Please upload a resume PDF or paste your resume text.");
    if (!jobDescription) return alert("Please paste a target job description.");

    setLoading(true);
    const formData = new FormData();
    if (file) formData.append("file", file);
    formData.append("resume_text", resumeText);
    formData.append("job_description", jobDescription);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://smarthire-ai-production-07d5.up.railway.app'}/api/analyze`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Server error status.");
      const data = await response.json();
      setAnalysisData(data);
    } catch (error) {
      console.error(error);
      alert("Analysis processing failed. Ensure backend server is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  // --- 🌟 NEW: BACKEND API PDF DOWNLOAD INTEGRATION STREAM 🌟 ---
  const handleDownloadReport = async () => {
    if (!analysisData) return;
    
    setDownloading(true);
    try {
const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://smarthire-ai-production-07d5.up.railway.app'}/api/download-report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(analysisData),
      });

      if (!response.ok) throw new Error("Failed to compile or stream PDF file from API endpoint.");

      // Receive binary blob stream from FastAPI FileResponse 
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Forces a programmatic trigger to download the file directly in-browser
      const link = document.createElement('a');
      link.href = url;
      link.download = "SmartHire_Match_Report.pdf";
      document.body.appendChild(link);
      link.click();
      
      // Garbage clean up memory management bounds
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF Downloader runtime breakdown:", error);
      alert("Failed to build PDF report. Please verify your Python backend dependencies.");
    } finally {
      setDownloading(false);
    }
  };

  const getRadarData = () => {
    if (!analysisData) return [];
    return [
      { subject: 'Skills Match', score: analysisData.match_score || 0, fullMark: 100 },
      { subject: 'Experience Alignment', score: Math.min(100, (analysisData.verified_competency_alignment?.length * 6) || 70), fullMark: 100 },
      { subject: 'Keyword Presence', score: 85, fullMark: 100 },
      { subject: 'Role Relevancy', score: analysisData.match_score || 0, fullMark: 100 },
    ];
  };

  const getBarData = () => {
    if (!analysisData) return [];
    return [
      { name: 'Core Match Score', Score: analysisData.match_score || 0 },
      { name: 'Gaps Penalty', Penalty: (analysisData.identified_critical_framework_gaps?.length * 5) || 15 }
    ];
  };

  return (
    <div className="app-container" style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>🎯 SmartHire AI</h1>
        <p className="no-print" style={{ color: '#555' }}>Instantly compare resumes against job descriptions with intelligent analytics.</p>
      </header>

      {/* --- INPUT SECTIONS --- */}
      <section className="input-section" style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
        <div style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center', borderRadius: '6px', background: '#fff', marginBottom: '20px' }}>
          <label htmlFor="resume-upload" style={{ cursor: 'pointer', color: '#0066cc', fontWeight: 'bold' }}>
            📁 Click to Upload Resume Document (.pdf)
          </label>
          <input type="file" id="resume-upload" accept=".pdf" onChange={handleFileChange} style={{ display: 'none' }} />
          {file && (
            <div style={{ marginTop: '10px', color: 'green' }}>
              ✓ Selected: {file.name} <button onClick={handleRemoveFile} style={{ background: '#ff4d4d', color: '#fff', border: 'none', padding: '2px 6px', borderRadius: '4px', marginLeft: '10px', cursor: 'pointer' }}>Remove</button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '300px' }}>
            <h3 style={{ marginBottom: '8px' }}>📋 Paste Resume Text</h3>
            <textarea style={{ width: '100%', height: '150px', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste resume copy here..." />
          </div>
          <div style={{ flex: '1', minWidth: '300px' }}>
            <h3 style={{ marginBottom: '8px' }}>💼 Job Description</h3>
            <textarea style={{ width: '100%', height: '150px', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste job requirements here..." />
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button onClick={handleAnalyze} disabled={loading} style={{ padding: '12px 30px', background: '#0066cc', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', width: '100%', maxWidth: '400px' }}>
            {loading ? "🔄 Processing via Gemini Engine..." : "🚀 Analyze Job Match"}
          </button>
        </div>
      </section>

      {/* --- DASHBOARD DISPLAY PANEL --- */}
      {analysisData && (
        <section className="results-section" style={{ borderTop: '2px solid #eee', paddingTop: '20px' }}>
          
          <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', marginBottom: '30px' }}>
            <div style={{ flex: '1', minWidth: '350px', background: '#fff', padding: '15px', borderRadius: '8px', border: '1px solid #eaeaea' }}>
              <h4 style={{ textAlign: 'center', color: '#555', margin: '0 0 10px 0' }}>Profile Strength Map</h4>
              <div style={{ width: '100%', height: 260 }}>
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

            <div style={{ flex: '1', minWidth: '350px', background: '#fff', padding: '15px', borderRadius: '8px', border: '1px solid #eaeaea' }}>
              <h4 style={{ textAlign: 'center', color: '#555', margin: '0 0 10px 0' }}>📈 Skills Breakdown</h4>
              <div style={{ width: '100%', height: 260 }}>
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

          {/* PIPELINE OUTPUT DISPLAY SECTION */}
          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #e0e0e0', marginTop: '20px' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #f0f0f0', paddingBottom: '15px', marginBottom: '25px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', color: '#2c3e50', fontWeight: '600' }}>
                📋 Pipeline Execution Analysis Output
              </h2>
              <div style={{ background: '#e2f0d9', color: '#385723', padding: '8px 18px', borderRadius: '20px', fontWeight: 'bold', fontSize: '15px' }}>
                Match Score: {analysisData.match_score || 0}%
              </div>
            </div>

            {/* Verified Competency Alignment Badge Row */}
            <div style={{ marginBottom: '25px' }}>
              <h3 style={{ fontSize: '15px', color: '#385723', margin: '0 0 12px 0', fontWeight: '600' }}>
                ✔ Verified Competency Alignment
              </h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {(analysisData.verified_competency_alignment || []).map((skill, index) => (
                  <span key={index} style={{ background: '#e2f0d9', color: '#385723', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '500', border: '1px solid #c5e0b4' }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Gaps / Strategy Split Row Grid Block */}
            <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', marginBottom: '25px' }}>
              
              {/* Identified Critical Framework Gaps */}
              <div style={{ flex: '1', minWidth: '300px' }}>
                <h3 style={{ fontSize: '15px', color: '#c00000', margin: '0 0 12px 0', fontWeight: '600' }}>
                  ⚠ Identified Critical Framework Gaps
                </h3>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {(analysisData.identified_critical_framework_gaps || []).map((gap, index) => (
                    <span key={index} style={{ background: '#fce4d6', color: '#c00000', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '500', border: '1px solid #f8cbad', width: '100%' }}>
                      {gap}
                    </span>
                  ))}
                </div>
              </div>

              {/* Optimization Feedback Strategy */}
              <div style={{ flex: '1', minWidth: '300px', background: '#fcf8e3', padding: '15px', borderRadius: '8px', border: '1px solid #faebcc' }}>
                <h3 style={{ fontSize: '15px', color: '#7f6000', margin: '0 0 10px 0', fontWeight: '600' }}>
                  💡 Optimization Feedback Strategy
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#404040', lineHeight: '1.6', fontStyle: 'italic' }}>
                  {analysisData.optimization_feedback_strategy || "No overview statement loaded."}
                </p>
              </div>

            </div>

            {/* High-Impact ATS Target Keywords Segment Box */}
            <div style={{ borderTop: '1px solid #eee', paddingTop: '20px' }}>
              <h3 style={{ fontSize: '15px', color: '#7f6000', margin: '0 0 12px 0', fontWeight: '600' }}>
                🔍 High-Impact ATS Target Keywords
              </h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {(analysisData.high_impact_ats_target_keywords || []).map((keyword, index) => (
                  <span key={index} style={{ background: '#fff2cc', color: '#7f6000', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '500', border: '1px solid #ffe599' }}>
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* 📥 UPDATED NATIVE API TRIGGER DOWNLOAD BUTTON */}
          <div className="no-print" style={{ textAlign: 'center', marginTop: '30px' }}>
            <button 
              onClick={handleDownloadReport} 
              disabled={downloading}
              style={{ 
                padding: '12px 25px', 
                background: downloading ? '#6c757d' : '#28a745', 
                color: '#fff', 
                border: 'none', 
                borderRadius: '6px', 
                fontWeight: 'bold', 
                fontSize: '16px', 
                cursor: downloading ? 'not-allowed' : 'pointer' 
              }}
            >
              {downloading ? "🔄 Compiling System PDF..." : "📥 Download Match Report"}
            </button>
          </div>

        </section>
      )}

    </div>
  );
}

export default App;