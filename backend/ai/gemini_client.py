import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv

# Load environmental configurations from the root folder
load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("CRITICAL ERROR: GEMINI_API_KEY is missing from your .env file.")

# Initialize the official current Google GenAI Client
client = genai.Client(api_key=API_KEY)

class GeminiService:
    @staticmethod
    def match_job(resume_text: str, job_description: str) -> dict:
        """
        Analyzes the resume text against the target job requirements using gemini-2.5-flash.
        """
        prompt = f"""
        Analyze the following Candidate Resume text against the target Job Description requirements.
        Perform a strict skill gap analysis. 
        
        Compute a match percentage integer (0-100).
        List matched skills.
        List missing critical skills.
        Provide overall helpful feedback for resume alignment.
        Provide standard keyword suggestions.

        Resume Text:
        {resume_text}

        Job Description Text:
        {job_description}
        """

        # Structuring standard expected object format output
        response_schema = {
            "type": "OBJECT",
            "properties": {
                "match_percentage": {"type": "INTEGER"},
                "matched_skills": {"type": "ARRAY", "items": {"type": "STRING"}},
                "missing_skills": {"type": "ARRAY", "items": {"type": "STRING"}},
                "resume_feedback": {"type": "STRING"},
                "keyword_suggestions": {"type": "ARRAY", "items": {"type": "STRING"}}
            },
            "required": ["match_percentage", "matched_skills", "missing_skills", "resume_feedback", "keyword_suggestions"]
        }

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=response_schema,
                temperature=0.2
            ),
        )
        
        # Parse text directly into native dictionary for the FastAPI endpoints response layer
        return json.loads(response.text)