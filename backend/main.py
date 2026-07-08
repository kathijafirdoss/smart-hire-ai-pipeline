import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Import the modular router from your api folder
from api.endpoints import router as api_router

# Load environment variables before bootstrapping the engine
load_dotenv()

# Initialize the primary FastAPI engine instance
app = FastAPI(title="SmartHire AI Backend Engine")

# --- STRICT CORS POLICY CONFIGURATION ---
# This allows your local React development server to talk to FastAPI safely
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Bind the api router structure 
app.include_router(api_router)

# Health Check Route
@app.get("/")
def read_root():
    return {
        "status": "Online", 
        "engine": "SmartHire AI Core Server Ingestion Active"
    }