import os
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from pypdf import PdfReader

# This perfectly resolves your folder path relative mapping issue
from services.gemini_service import GeminiService

router = APIRouter()

def get_pdf_text(file: UploadFile) -> str:
    """Helper function to parse incoming PDF streams into text."""
    try:
        pdf_reader = PdfReader(file.file)
        text = "".join([page.extract_text() or "" for page in pdf_reader.pages])
        return text.strip()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read PDF file content: {str(e)}")

@router.post("/match-job")
async def match_job(
    file: UploadFile = File(None), 
    resume_text: str = Form(None), 
    job_description: str = Form(None),
    job_desc: str = Form(None)  # Dynamic alias fallback catcher to prevent 422 errors
):
    final_resume = ""
    
    # Extract Resume Text
    if file:
        final_resume = get_pdf_text(file)
    elif resume_text:
        final_resume = resume_text.strip()

    # Normalize Job Description Field
    final_jd = job_description or job_desc
    if final_jd:
        final_jd = final_jd.strip()

    if not final_resume:
        return JSONResponse(status_code=400, content={"detail": "Please upload a readable PDF resume or paste your text profile."})
        
    if not final_jd:
        return JSONResponse(status_code=400, content={"detail": "Job description input parameter cannot be empty."})
        
    try:
        # Route to your AI service layer
        ai_analysis = GeminiService.match_job(final_resume, final_jd)
        return JSONResponse(status_code=200, content=ai_analysis)
    except Exception as e:
        import traceback
        traceback.print_exc()   # prints the full error in the terminal
        return JSONResponse(
            status_code=500,
            content={"detail": str(e)}
        )