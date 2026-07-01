import sys
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Force python environment context tracing to see current folder depth automatically
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from api.endpoints import router as api_router

app = FastAPI(title="SmartHire AI - Production API Hub")

# --- NEW: Enable CORS Settings so Frontend can talk to Backend ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows your React development site to make requests safely
    allow_credentials=True,
    allow_methods=["*"], # Allows POST, GET, etc.
    allow_headers=["*"], # Allows custom headers like multipart/form-data
)

@app.get("/")
async def root():
    return {
        "status": "online",
        "project": "SmartHire-AI Modular Architecture Core",
        "documentation": "Go to http://127.0.0.1:8000/docs to explore active AI endpoints!"
    }

# Incorporate sub-router clusters seamlessly
app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)