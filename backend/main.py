from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# Import your live modular router from backend/api/endpoints.py
from api.endpoints import router as api_router

app = FastAPI(
    title="SmartHire AI ATS Pipeline",
    description="Enterprise-Grade Dynamic Analytics Optimization Engine",
    version="1.0.0"
)

# ==========================================
# 🌐 CORS SECURITY PIPELINE CONFIGURATION
# ==========================================
# This allows your Vite React frontend (http://localhost:5173) to communicate 
# smoothly with your Uvicorn backend server without network blocks.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all development environments to connect
    allow_credentials=True,
    allow_methods=["*"],  # Allows standard GET, POST, OPTIONS requests
    allow_headers=["*"],
)

# ==========================================
# 🚀 REGISTER LIVE API ROUTER WORKFLOWS
# ==========================================
# This hooks up both /api/analyze and /api/analyze-file directly from endpoints.py
# and completely overwrites any hardcoded dummy 77% scores!
app.include_router(api_router)

# Root status diagnostic check route
@app.get("/")
def read_root():
    return {
        "status": "Online",
        "pipeline_engine": "Active",
        "integration_target": "Google Gemini Live Cloud API"
    }

if __name__ == "__main__":
    import uvicorn
    # Boots up the development server process locally on port 8000
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)