import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

# Instantiates the clean, modern SDK client object
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def call_gemini_api(prompt_text: str) -> str:
    """
    Submits the prompt text to Google Gemini using the modern flash model engine.
    """
    try:
        # gemini-2.5-flash is ultra-fast and completely supported by the modern client
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt_text
        )
        
        if response and response.text:
            return response.text
        return "{}"
    except Exception as e:
        print(f"Direct API Client Connection Breakdown: {str(e)}")
        raise e