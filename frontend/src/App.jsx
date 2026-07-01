import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!file && !resumeText.trim()) {
      alert("⚠️ Please provide a resume! Upload your PDF in Step 1 or paste your resume text.");
      return;
    }
    if (!jd.trim()) {
      alert("⚠️ Please paste a Target Job Description in Step 2!");
      return;
    }

    setLoading(true);
    setResult(null);
    
    // Constructing FormData to mirror the exact backend requirements
    const formData = new FormData();
    if (file) {
      formData.append('file', file);
    }
    if (resumeText.trim()) {
      formData.append('resume_text', resumeText.trim());
    }
    
    // Feeding BOTH fields expected by your working FastAPI setup
    formData.append('job_description', jd.trim());
    formData.append('job_desc', jd.trim());

    try {
      // Direct post route to your active backend port
      const response = await axios.post(`http://127.0.0.1:8000/match-job`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
    } catch (error) {
      console.error("Connection Interface Failure:", error);
      const serverErr = error.response?.data?.detail || "Network connection drop. Verify your backend console window.";
      alert(`Error Message: ${JSON.stringify(serverErr)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '30px', fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif', maxWidth: '950px', margin: '0 auto', color: '#1F2937' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ color: '#4F46E5', fontSize: '2.5rem', marginBottom: '10px' }}>🎯 SmartHire-AI</h1>
        <p style={{ color: '#6B7280', fontSize: '1.1rem' }}>Enterprise Placement & Performance Analytics Hub</p>
      </header>
      
      <div style={{ background: '#F9FAFB', padding: '30px', borderRadius: '16px', border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ marginTop: 0, color: '#374151', fontSize: '1.25rem' }}>📁 Step 1: Supply Candidate Profile Data</h3>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#4B5563' }}>Upload Document (PDF format only):</label>
        <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} style={{ marginBottom: '20px', display: 'block', padding: '8px', background: '#FFF', border: '1px solid #D1D5DB', borderRadius: '8px', width: '100%' }} />
        
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#4B5563' }}>Alternative: Paste Raw Profile Text Stream</label>
        <textarea rows="4" placeholder="If your document reader errors out, paste text manually..." value={resumeText} onChange={(e) => setResumeText(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '14px', marginBottom: '25px', resize: 'vertical' }} />
        
        <hr style={{ border: '0', borderTop: '1px solid #E5E7EB', margin: '25px 0' }} />
        
        <h3 style={{ color: '#374151', fontSize: '1.25rem' }}>📝 Step 2: Target Framework Specification</h3>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#4B5563' }}>Paste Core Job Requirements:</label>
        <textarea rows="6" placeholder="Paste structural system responsibilities or target framework definitions here..." value={jd} onChange={(e) => setJd(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '14px', resize: 'vertical' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px' }}>
        <button onClick={handleAnalyze} disabled={loading} style={{ background: '#4F46E5', color: '#FFF', border: 'none', padding: '16px 36px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '18px', boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)', transition: 'all 0.2s' }}>
          {loading ? "⚡ Processing via Gemini Engine..." : "Analyze ATS Match Score"}
        </button>
      </div>

      {result && (
        <div style={{ background: '#FFF', padding: '30px', borderRadius: '16px', border: '1px solid #E5E7EB', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #F3F4F6', paddingBottom: '15px', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, color: '#111827' }}>📊 Pipeline Execution Analysis Output</h2>
            <div style={{ background: result.match_percentage >= 70 ? '#DEF7EC' : '#FEDEE0', color: result.match_percentage >= 70 ? '#03543F' : '#9B1C1C', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '1.1rem' }}>
              Match Score: {result.match_percentage}%
            </div>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: '#065F46', marginBottom: '8px' }}>✅ Verified Competency Alignment</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {result.matched_skills?.map((skill, index) => (
                <span key={index} style={{ background: '#E6F4EA', color: '#137333', padding: '6px 12px', borderRadius: '6px', fontSize: '14px', fontWeight: '500' }}>{skill}</span>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: '#9B1C1C', marginBottom: '8px' }}>⚠️ Identified Critical Framework Gaps</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {result.missing_skills?.map((skill, index) => (
                <span key={index} style={{ background: '#FCE8E6', color: '#C5221F', padding: '6px 12px', borderRadius: '6px', fontSize: '14px', fontWeight: '500' }}>{skill}</span>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: '#1E3A8A', marginBottom: '8px' }}>💡 Optimization Feedback Strategy</h4>
            <p style={{ background: '#EFF6FF', color: '#1E40AF', padding: '15px', borderRadius: '8px', fontSize: '14.5px', lineHeight: '1.6', margin: 0 }}>{result.resume_feedback}</p>
          </div>

          <div>
            <h4 style={{ color: '#854D0E', marginBottom: '8px' }}>🔍 High-Impact ATS Target Keywords</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {result.keyword_suggestions?.map((kw, index) => (
                <span key={index} style={{ background: '#FEF9C3', color: '#713F12', padding: '6px 12px', borderRadius: '6px', fontSize: '13px' }}>{kw}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;