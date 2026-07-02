import os
import json
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pypdf

# Assuming your gemini connection helper sits inside a file named gemini_client.py
# If it is named differently or sits directly here, adjust imports accordingly.
# from ai.gemini_client import generate_ai_response 

app = FastAPI(title="SmartHire AI Backend Engine")

# --- CORS POLICY CROSS-COMMUNICATION CONFIGURATION ---
# Allows your React development server running on port 5173 to safely make network calls here
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- HELPER FUNCTION: PDF TEXT EXTRACTION ---
def extract_text_from_pdf(file_obj) -> str:
    try:
        pdf_reader = pypdf.PdfReader(file_obj)
        extracted_text = ""
        for page in pdf_reader.pages:
            text = page.extract_text()
            if text:
                extracted_text += text + "\n"
        return extracted_text.strip()
    except Exception as e:
        print(f"Error reading PDF content stream: {str(e)}")
        return ""

# --- THE PRINCIPAL API ANALYTICS ENDPOINT ---
@app.post("/api/analyze")
async def analyze_resume(
    file: UploadFile = File(None),
    resume_text: str = Form(""),
    job_description: str = Form("")  # ✨ Updated variable alignment matching Frontend
):
    # 1. Validation check across multi-part bounds
    final_resume_content = ""
    
    if file:
        print(f"Processing uploaded file document: {file.filename}")
        final_resume_content = extract_text_from_pdf(file.file)
    
    # If file was empty or failed, fallback to the raw pasted text area content stream
    if not final_resume_content and resume_text:
        final_resume_content = resume_text

    if not final_resume_content:
        raise HTTPException(status_code=400, detail="Could not retrieve any clean text from uploaded PDF or pasted text bounds.")
    
    if not job_description:
        raise HTTPException(status_code=400, detail="Missing required target Job Description payload string mapping matrix.")

    # 2. Build Structured Prompt Engineering Instruction Set
    system_prompt = f"""
    You are an advanced expert level corporate Technical Recruiter and ATS Application Tracking Optimizer.
    Analyze the Candidate Resume against the Job Description metrics provided below.
    
    --- CANDIDATE RESUME RAW CONTENT STREAM ---
    {final_resume_content}
    
    --- TARGET JOB DESCRIPTION REQUIREMENTS ---
    {job_description}
    
    --- OUTPUT CONSTRAINTS ---
    Calculate a high-fidelity 'match_score' percentage integer value (0 to 100).
    Identify a list of vital 'missing_keywords' or skill gaps present in the job spec but absent from the resume.
    
    Return your entire answer STRICTLY as a valid JSON string object. Do not include markdown code block ticks (`json or `) or conversational pleasantries.
    JSON Format to return:
    {{
        "match_score": 85,
        "missing_keywords": ["Docker", "Kubernetes", "CI/CD Pipelines", "TypeScript"]
    }}
    """

    # 3. Secure AI Engine Ingestion Lifecycle execution
    try:
        # Mocking processing logic or routing straight to your gemini client interface layer:
        # response_text = generate_ai_response(system_prompt)
        
        # --- STATIC FALLBACK MOCK FOR TERMINAL CONNECTIVITY TESTING ---
        # If your live Google client integration layer is disconnected right now, 
        # this ensures your server handles the network call safely and stays alive.
        mock_score = 78
        if "react" in final_resume_content.lower() or "react" in job_description.lower():
            mock_score = 92
            
        simulated_json_response = {
            "match_score": mock_score,
            "missing_keywords": ["System Architecture Docs", "Unit Testing", "Microservices Design"]
        }
        
        print("Successfully structured profile parameters. Sending payload down stream.")
        return simulated_json_response

    except Exception as ai_err:
        print(f"AI Matrix Pipeline processing breakdown: {str(ai_err)}")
        # Production structural safety fallback baseline
        return {
            "match_score": 50,
            "missing_keywords": ["Error mapping automated metrics cleanly. Verify engine configurations."]
        }

@app.get("/")
def read_root():
    return {"status": "Online", "engine": "SmartHire AI Core Server Ingestion Active"}