import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Import the modular router from your specific api folder
from api.endpoints import router as api_router

load_dotenv()

app = FastAPI(title="SmartHire AI Backend Engine")

# --- 🌟 CRITICAL: CORS POLICY FIXES FOR CONNECTION DROPS 🌟 ---
# This explicitly grants your React Frontend permissions to access the local loopback port
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect your modular sub-routes to the main server app instance
app.include_router(api_router)

@app.get("/")
def read_root():
    return {"status": "Online", "engine": "SmartHire AI Core Server Ingestion Active"}