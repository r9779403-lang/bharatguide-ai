from __future__ import annotations

import io
import os
from typing import Any

import fitz
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="BharatGuide AI API",
    version="0.1.0",
    description="Starter API for document ingestion. AI/RAG is not connected yet.",
)

allowed_origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://bharatguide-ai.onrender.com",
]
extra_origins = os.getenv("FRONTEND_ORIGIN", "")
if extra_origins:
    allowed_origins.extend(origin.strip() for origin in extra_origins.split(",") if origin.strip())

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

MAX_PDF_BYTES = 10 * 1024 * 1024
MAX_EXTRACTED_CHARS = 250_000


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str


@app.get("/", response_model=HealthResponse)
@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok", service="bharatguide-ai-api", version="0.1.0")


@app.post("/api/documents/extract")
async def extract_pdf(file: UploadFile = File(...)) -> dict[str, Any]:
    """Extract page-wise text from a PDF for the next RAG pipeline stage.

    This endpoint does not store files, verify official sources, or generate AI answers.
    """
    filename = file.filename or "uploaded.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=415, detail="Only PDF files are accepted.")

    raw = await file.read(MAX_PDF_BYTES + 1)
    if len(raw) > MAX_PDF_BYTES:
        raise HTTPException(status_code=413, detail="PDF must be 10 MB or smaller.")
    if not raw.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid PDF.")

    try:
        with fitz.open(stream=io.BytesIO(raw), filetype="pdf") as document:
            pages = []
            total_chars = 0
            for index, page in enumerate(document):
                page_text = page.get_text("text").strip()
                if page_text:
                    remaining = MAX_EXTRACTED_CHARS - total_chars
                    if remaining <= 0:
                        break
                    page_text = page_text[:remaining]
                    total_chars += len(page_text)
                pages.append({"page": index + 1, "text": page_text})
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Could not read this PDF file.") from exc

    return {
        "filename": filename,
        "page_count": len(pages),
        "character_count": total_chars,
        "pages": pages,
        "notice": "Text extraction only. No AI analysis, source verification, or permanent storage is performed.",
    }
