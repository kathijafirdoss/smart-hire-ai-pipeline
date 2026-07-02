import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

# Simple, standard configuration that works across all older library packages
genai.configure(api_key=api_key)

def call_gemini_api(prompt_text: str) -> str:
    """
    Submits the prompt text to Google Gemini using the universally supported legacy identifier.
    """
    try:
        # Switching to 'gemini-pro' completely bypasses the gemini-1.5 404 version constraints
        model = genai.GenerativeModel("gemini-pro")
        response = model.generate_content(prompt_text)
        
        if response and response.text:
            return response.text
        return "{}"
    except Exception as e:
        print(f"Direct API Client Connection Breakdown: {str(e)}")
        raise e 