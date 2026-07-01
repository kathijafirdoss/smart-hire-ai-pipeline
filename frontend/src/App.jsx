import React, { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

// ==========================================
// 📊 INTERVIEWER-FACING ANALYTICS COMPONENT
// ==========================================
function AnalyticsDashboard({ matchScore, competencyCount, gapsCount }) {
  const skillData = [
    { subject: 'Core Alignment', A: matchScore, fullMark: 100 },
    { subject: 'Keyword Density', A: Math.min(competencyCount * 6.5, 100), fullMark: 100 },
    { subject: 'Gap Minimization', A: Math.max(100 - (gapsCount * 12), 15), fullMark: 100 },
    { subject: 'Pipeline Match', A: matchScore >= 95 ? 100 : matchScore + 3, fullMark: 100 },
  ];

  return (
    <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '12px', marginTop: '30px', border: '1px solid #e2e8f0' }}>
      <h3 style={{ color: '#1e293b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        📊 Advanced Pipeline System Analytics
      </h3>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: '440px', height: '300px', background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h4 style={{ textAlign: 'center', margin: '0 0 10px 0', color: '#64748b', fontSize: '14px' }}>Aptitude Area Vector Coverage</h4>
          <ResponsiveContainer width="100%" height="90%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={skillData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
              <Radar name="Match Metric" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.35} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ width: '100%', maxWidth: '440px', height: '300px', background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h4 style={{ textAlign: 'center', margin: '0 0 10px 0', color: '#64748b', fontSize: '14px' }}>Parameter Variance Breakdown</h4>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={skillData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <XAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="A" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Score %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 🚀 MAIN WORKFLOW SYSTEM
// ==========================================
export default function App() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!jobDescription || (!resumeText && !file)) {
      alert('Please provide a Job Description and either paste text OR upload a Resume PDF.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('job_description', jobDescription);
      
      let endpoint = 'http://127.0.0.1:8000/api/analyze';
      
      if (file) {
        formData.append('file', file);
        endpoint = 'http://127.0.0.1:8000/api/analyze-file';
      } else {
        formData.append('resume_text', resumeText);
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Server upload parsing pipeline error.');
      const data = await response.json();
      setAnalysisResult(data);
    } catch (error) {
      console.error(error);
      alert('Analysis processing failed. Ensure backend server is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearFile = () => {
    setFile(null);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, sans-serif', color: '#334155' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', color: '#1e293b', margin: '0 0 8px 0' }}>SmartHire AI</h1>
        <p style={{ color: '#64748b', margin: 0, fontSize: '1.1rem' }}>Enterprise-Grade Full Stack ATS Optimization Pipeline</p>
      </header>

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '32px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* File Upload Component */}
          <div style={{ border: file ? '2px solid #10b981' : '2px dashed #cbd5e1', padding: '24px', borderRadius: '8px', textAlign: 'center', background: '#f8fafc', transition: 'all 0.2s' }}>
            <label style={{ cursor: 'pointer', fontWeight: '600', color: '#2563eb', display: 'block' }}>
              📁 Click to Upload Resume Document (.pdf)
              <input type="file" accept=".pdf" onChange={(e) => { setFile(e.target.files[0]); }} style={{ display: 'none' }} />
            </label>
            {file ? (
              <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                <span style={{ color: '#10b981', fontWeight: '500' }}>✓ Selected: {file.name}</span>
                <button type="button" onClick={handleClearFile} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', cursor: 'pointer' }}>
                  Remove File
                </button>
              </div>
            ) : (
              <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>Optional: Uploading a file skips the manual box below</p>
            )}
          </div>

          {/* Side-by-Side Dual Dark-Themed Input Layout Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', minHeight: '260px' }}>
            
            {/* Box 1: Alternative Raw Text Stream Input (NOW IN EXECUTIVE DARK MODE 🌙) */}
            <div>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#475569' }}>📋 Alternative: Paste Raw Text Stream</label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste candidate experience profiles manually..."
                style={{ 
                  width: '100%', 
                  height: '85%', 
                  padding: '12px', 
                  border: '1px solid #475569', 
                  borderRadius: '8px', 
                  resize: 'none', 
                  background: '#334155', 
                  color: '#f8fafc', 
                  fontFamily: 'inherit' 
                }}
              />
            </div>

            {/* Box 2: Core Job Requirements Input */}
            <div>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#475569' }}>💼 Paste Core Job Requirements</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste target job structure rules here..."
                style={{ 
                  width: '100%', 
                  height: '85%', 
                  padding: '12px', 
                  border: '1px solid #cbd5e1', 
                  borderRadius: '8px', 
                  resize: 'none', 
                  background: '#334155', 
                  color: '#f8fafc', 
                  fontFamily: 'inherit' 
                }}
              />
            </div>

          </div>

          <button type="submit" disabled={loading} style={{ padding: '14px', background: loading ? '#94a3b8' : '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? '⚙️ Processing Multi-part Document Streams...' : '🚀 Analyze ATS Match Score'}
          </button>
        </form>
      </div>

      {/* Analysis Output View Render Pipeline */}
      {analysisResult && (
        <div style={{ marginTop: '40px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #f1f5f9', paddingBottom: '16px', marginBottom: '24px' }}>
            <h2 style={{ margin: 0, color: '#1e293b' }}>📊 Pipeline Execution Analysis Output</h2>
            <div style={{ background: '#dcfce7', color: '#16a34a', fontWeight: '700', padding: '10px 20px', borderRadius: '9999px', fontSize: '1.2rem', border: '1px solid #bbf7d0' }}>
              Match Score: {analysisResult.match_score || 0}%
            </div>
          </div>
          <div style={{ marginBottom: '28px' }}>
            <h4 style={{ color: '#16a34a', margin: '0 0 12px 0' }}>✅ Verified Competency Alignment</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {analysisResult.verified_competencies?.map((skill, index) => <span key={index} style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem' }}>{skill}</span>)}
            </div>
          </div>
          <div style={{ marginBottom: '28px' }}>
            <h4 style={{ color: '#dc2626', margin: '0 0 12px 0' }}>⚠️ Identified Critical Framework Gaps</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {analysisResult.critical_gaps?.map((gap, index) => <span key={index} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem' }}>{gap}</span>)}
            </div>
          </div>
          <div style={{ marginBottom: '28px', background: '#f8fafc', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
            <h4 style={{ color: '#2563eb', margin: '0 0 8px 0' }}>💡 Optimization Feedback Strategy</h4>
            <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.6', color: '#475569' }}>{analysisResult.optimization_strategy}</p>
          </div>
          <div style={{ marginBottom: '28px' }}>
            <h4 style={{ color: '#d97706', margin: '0 0 12px 0' }}>🔍 High-Impact ATS Target Keywords</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {analysisResult.high_impact_keywords?.map((keyword, index) => <span key={index} style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem' }}>{keyword}</span>)}
            </div>
          </div>
          <AnalyticsDashboard matchScore={analysisResult.match_score || 0} competencyCount={analysisResult.verified_competencies?.length || 0} gapsCount={analysisResult.critical_gaps?.length || 0} />
        </div>
      )}
    </div>
  );
}