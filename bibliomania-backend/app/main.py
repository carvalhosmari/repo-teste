import os
import django

# Initialize Django ORM before importing any models
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "app.django_settings")
django.setup()

import threading

def _run_migrations():
    from django.core.management import call_command
    call_command("migrate", "--run-syncdb", verbosity=0)

threading.Thread(target=_run_migrations).start()

from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles

from app.routes.leitor_routes import router as leitor_router
from app.routes.livro_routes import router as livro_router
from app.routes.emprestimo_routes import router as emprestimo_router

app = FastAPI(title="Bibliomania API", version="1.0.0")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

app.include_router(leitor_router)
app.include_router(livro_router)
app.include_router(emprestimo_router)


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

# Serve frontend static files
STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
if STATIC_DIR.exists():
    app.mount("/assets", StaticFiles(directory=STATIC_DIR / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(request: Request, full_path: str):
        file_path = STATIC_DIR / full_path
        if file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(STATIC_DIR / "index.html")
