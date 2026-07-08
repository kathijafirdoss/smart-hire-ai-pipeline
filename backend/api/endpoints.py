import os
import json
import io
from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from fastapi.responses import FileResponse
import pypdf
from dotenv import load_dotenv
from google import genai
from google.genai import types
import fpdf  # Ensure you run 'pip install fpdf2' inside your active virtual environment

# Load variables before initializing the client engine
load_dotenv()

router = APIRouter()

# Secures connection mapping session safely
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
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
@router.post("/api/analyze")
async def analyze_resume(
    file: UploadFile = File(None),
    resume_text: str = Form(""),
    job_description: str = Form("")
):
    final_resume_content = ""
    
    if file:
        file_bytes = await file.read()
        file_io = io.BytesIO(file_bytes)
        final_resume_content = extract_text_from_pdf(file_io)
    
    if not final_resume_content and resume_text:
        final_resume_content = resume_text

    if not final_resume_content:
        raise HTTPException(status_code=400, detail="Could not retrieve any clean text from uploaded PDF or pasted text bounds.")
    
    if not job_description:
        raise HTTPException(status_code=400, detail="Missing required target Job Description payload.")

    # High-fidelity instruction prompt matrix mapping
    user_prompt = f"""
    Analyze the Candidate Resume against the Job Description metrics provided below.
    
    --- CANDIDATE RESUME RAW CONTENT STREAM ---
    {final_resume_content}
    
    --- TARGET JOB DESCRIPTION REQUIREMENTS ---
    {job_description}
    """

    system_instruction_text = """
    You are an advanced expert level corporate Technical Recruiter and ATS Application Tracking Optimizer.
    
    Calculate a high-fidelity 'match_score' percentage integer value (0 to 100).
    Identify a list of vital 'missing_keywords' or skill gaps present in the job spec but absent from the resume.
    Extract an array of matched technical keywords, methodologies, or concepts for 'verified_competency_alignment'.
    Extract an array of explicit framework, machinery, or structural absences for 'identified_critical_framework_gaps'.
    Provide a detailed optimization review paragraph for 'optimization_feedback_strategy'.
    Extract an array of highly relevant industrial keywords to add for 'high_impact_ats_target_keywords'.
    
    Return your entire answer STRICTLY as a valid JSON string object. Do not include markdown code block ticks (```json or ```) or conversational pleasantries.
    
    JSON Format to return:
    {
        "match_score": 77,
        "missing_keywords": ["Docker", "Kubernetes"],
        "verified_competency_alignment": ["Installation", "Testing", "Commissioning", "Maintenance"],
        "identified_critical_framework_gaps": ["Experience with specialized equipment", "Rapid fault diagnosis"],
        "optimization_feedback_strategy": "The resume presents a strong foundation in service engineering, aligning well with many core responsibilities...",
        "high_impact_ats_target_keywords": ["Specialized Equipment", "Complex Systems Troubleshooting", "Data Analytics"]
    }
    """

    try:
        # Fixed execution block utilizing reliable configuration object mappings
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction_text,
                response_mime_type="application/json"
            )
        )
        
        raw_text = response.text.strip()
        if raw_text.startswith("```"):
            raw_text = raw_text.strip("```").strip("json").strip()
            
        return json.loads(raw_text)

    except Exception as ai_err:
        print(f"AI Matrix Pipeline processing breakdown: {str(ai_err)}")
        return {
            "match_score": 50,
            "missing_keywords": ["Error mapping automated metrics cleanly."],
            "verified_competency_alignment": ["Configuration Error Setup"],
            "identified_critical_framework_gaps": ["Pipeline Failure Intercept"],
            "optimization_feedback_strategy": f"Engine trace exception: {str(ai_err)}",
            "high_impact_ats_target_keywords": ["System Integration", "Performance Monitoring"]
        }

# --- PROGRAMMATIC PDF DOWNLOAD ROUTE ---
@router.post("/api/download-report")
async def generate_and_download_report(data: dict):
    try:
        pdf = fpdf.FPDF()
        pdf.add_page()
        
        # Report Title Accent Header
        pdf.set_font("Arial", "B", 18)
        pdf.set_text_color(40, 102, 204) 
        pdf.cell(0, 12, "SmartHire AI -- ATS Performance Report", ln=1, align="C")
        pdf.ln(5)
        
        # Compatibility Score Bar
        pdf.set_font("Arial", "B", 14)
        pdf.set_text_color(44, 62, 80)
        pdf.cell(0, 10, f"Overall Job Compatibility Score: {data.get('match_score', 0)}%", ln=1)
        pdf.ln(4)
        
        # Feedback Strategy Block
        pdf.set_font("Arial", "B", 12)
        pdf.cell(0, 8, "Optimization Feedback Strategy:", ln=1)
        pdf.set_font("Arial", "I", 10)
        pdf.set_text_color(60, 60, 60)
        
        # Sanitize text blocks to safeguard FPDF latin-1 compression layout engine
        clean_strategy = str(data.get('optimization_feedback_strategy', 'No data loaded.')).encode('latin-1', 'ignore').decode('latin-1')
        pdf.multi_cell(0, 6, clean_strategy)
        pdf.ln(6)
        
        # High Impact Keywords Block
        pdf.set_font("Arial", "B", 12)
        pdf.set_text_color(44, 62, 80)
        pdf.cell(0, 8, "Recommended High-Impact Keywords to Embed:", ln=1)
        pdf.set_font("Arial", "", 10)
        
        keywords_list = data.get('high_impact_ats_target_keywords', [])
        if keywords_list:
            keywords_string = ", ".join(keywords_list).encode('latin-1', 'ignore').decode('latin-1')
            pdf.multi_cell(0, 6, keywords_string)
        else:
            pdf.cell(0, 6, "None flagged for addition.", ln=1)
            
        output_file_name = "SmartHire_Match_Report.pdf"
        pdf.output(output_file_name)
        
        if os.path.exists(output_file_name):
            return FileResponse(
                path=output_file_name,
                filename=output_file_name,
                media_type="application/pdf"
            )
        else:
            raise HTTPException(status_code=500, detail="Local PDF compilation mismatch.")
            
    except Exception as e:
        print(f"PDF Assembly Failure: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to compile PDF stream: {str(e)}")