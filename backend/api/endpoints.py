from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pypdf import PdfReader
import io
import json

# Bring in the live analysis engine function using the correct path folder map
from services.gemini_service import analyze_ats_match

router = APIRouter()

@router.post("/api/analyze-file")
async def analyze_file(
    job_description: str = Form(...),
    file: UploadFile = File(...)
):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Please upload a standard valid PDF profile.")
        
    try:
        # Stream the uploaded physical PDF document binary bytes directly into memory
        contents = await file.read()
        pdf_buffer = io.BytesIO(contents)
        reader = PdfReader(pdf_buffer)
        
        # Loop through pages and convert physical document data to string format
        extracted_text = ""
        for page in reader.pages:
            extracted_text += page.extract_text() or ""
            
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="The file provided contains unreadable empty space layers.")
            
        # Execute the real dynamic live AI extraction pipeline call using your service layer
        live_data_payload = analyze_ats_match(extracted_text, job_description)
        
        # Ensure it turns into a dictionary if it comes back as a raw JSON string stream
        if isinstance(live_data_payload, str):
            return json.loads(live_data_payload)
            
        return live_data_payload
        
    except Exception as pipeline_error:
        raise HTTPException(status_code=500, detail=f"Live Processing Terminal Error: {str(pipeline_error)}")