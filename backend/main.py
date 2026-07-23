import os
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv

# Load config
load_dotenv()

# Import local serverless function routers
from functions.auth.main import router as auth_router
from functions.fir.main import router as fir_router
from functions.criminals.main import router as criminals_router
from functions.audit.main import router as audit_router
from functions.chat.main import router as chat_router

app = FastAPI(
    title="KSP Intelligence Portal Backend",
    description="Unified API Gateway serving local API and static frontend assets on a single host."
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Aggregate Routers
app.include_router(auth_router)
app.include_router(fir_router)
app.include_router(criminals_router)
app.include_router(audit_router)
app.include_router(chat_router)

# Serve static frontend files on the same port
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

if os.path.exists(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{catchall:path}")
    def serve_frontend(catchall: str):
        # Do not catch API requests that might have reached here as 404s
        if catchall.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")
        
        file_path = os.path.join(frontend_dist, catchall)
        if catchall and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/")
    def read_root():
        return {
            "status": "online",
            "system": "KSP Intelligence Portal API",
            "version": "2.4",
            "note": "Frontend dist directory not found. Please build frontend."
        }

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8080))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)

