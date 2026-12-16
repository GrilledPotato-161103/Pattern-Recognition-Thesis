"""FastAPI server for the Collaborative PDF Review Workbench.

Exposes:
- Client-side compiler asset manifest (`/api/assets/manifest`) & PDF streaming (`/api/assets/pdf/{name}`)
- Public shared workspace 3s event bundle ingestion (`/api/workspaces/{ws}/events/bundle`)
- 3s-windowed event pull & workspace snapshot (`/api/workspaces/{ws}/events/pull`)
- Client phase cookie synchronization (`/api/client/cookie-sync`)
"""
from __future__ import annotations

import hashlib
import json
import os
import urllib.parse
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .db import ReviewDatabase
from .event_bundler import EventBundlerEngine

REVIEW_UI_ROOT = Path(__file__).resolve().parent.parent
REPO_ROOT = REVIEW_UI_ROOT.parent
PUBLIC_DIR = REVIEW_UI_ROOT / "public"
ASSETS_DIR = PUBLIC_DIR / "assets"
PDF_DIR = Path(os.environ.get("REVIEW_PDF_DIR", str(REPO_ROOT / "pdf"))).resolve()
DB_PATH = Path(os.environ.get("REVIEW_DB_PATH", str(REVIEW_UI_ROOT / "data" / "review.sqlite3"))).resolve()

db = ReviewDatabase(DB_PATH)
bundler = EventBundlerEngine(db)

app = FastAPI(
    title="Collaborative Thesis PDF Review Workbench",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EventItem(BaseModel):
    eventId: str
    type: str
    payload: dict[str, Any] = Field(default_factory=dict)


class EventBundleRequest(BaseModel):
    actorId: str = Field(..., min_length=1, max_length=80)
    actorName: str = Field(..., min_length=1, max_length=40)
    ownerToken: str = Field(..., min_length=8, max_length=128)
    events: list[EventItem] = Field(default_factory=list)


class CookieSyncRequest(BaseModel):
    cookieValue: str = Field(..., max_length=3900)


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:16]


def _list_pdfs() -> list[dict[str, Any]]:
    if not PDF_DIR.exists():
        return []
    items = []
    for p in sorted(PDF_DIR.glob("*.pdf")):
        stat = p.stat()
        items.append(
            {
                "name": p.name,
                "url": f"/api/assets/pdf/{urllib.parse.quote(p.name)}",
                "size": stat.st_size,
                "mtime": int(stat.st_mtime),
                "hash": _sha256_file(p),
            }
        )
    return items


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "ok", "pdfDir": str(PDF_DIR), "pdfs": [p["name"] for p in _list_pdfs()]}


@app.get("/api/assets/manifest")
def asset_manifest() -> dict[str, Any]:
    """Manifest consumed by the client-side compiler engine to pull & build the page."""
    styles = [
        {
            "id": "pdf-viewer-css",
            "url": "/assets/vendor/pdfjs/pdf_viewer.min.css",
            "hash": _sha256_file(ASSETS_DIR / "vendor/pdfjs/pdf_viewer.min.css"),
        },
        {
            "id": "app-css",
            "url": "/assets/styles/app.css",
            "hash": _sha256_file(ASSETS_DIR / "styles/app.css"),
        },
    ]
    templates = {
        "shell": {
            "url": "/assets/templates/shell.html",
            "hash": _sha256_file(ASSETS_DIR / "templates/shell.html"),
        },
        "threadCard": {
            "url": "/assets/templates/thread-card.html",
            "hash": _sha256_file(ASSETS_DIR / "templates/thread-card.html"),
        },
    }
    vendor_scripts = [
        {
            "id": "pdfjs",
            "url": "/assets/vendor/pdfjs/pdf.min.js",
            "workerUrl": "/assets/vendor/pdfjs/pdf.worker.min.js",
            "hash": _sha256_file(ASSETS_DIR / "vendor/pdfjs/pdf.min.js"),
        }
    ]
    module_names = [
        "cookieStore.js",
        "syncEngine.js",
        "activityUndo.js",
        "pdfViewer.js",
        "commentMonitor.js",
        "bootstrap.js",
    ]
    modules = [
        {
            "name": name,
            "url": f"/assets/modules/{name}",
            "hash": _sha256_file(ASSETS_DIR / "modules" / name),
        }
        for name in module_names
    ]
    pdfs = _list_pdfs()
    default_pdf = "report.pdf" if any(p["name"] == "report.pdf" for p in pdfs) else (pdfs[0]["name"] if pdfs else "")

    manifest_hash = hashlib.sha256(
        json.dumps([styles, templates, vendor_scripts, modules], sort_keys=True).encode("utf-8")
    ).hexdigest()[:12]

    return {
        "version": manifest_hash,
        "styles": styles,
        "templates": templates,
        "vendorScripts": vendor_scripts,
        "modules": modules,
        "pdfs": pdfs,
        "defaultPdf": default_pdf,
        "syncConfig": {
            "bundleWindowMs": 3000,
            "pollIntervalMs": 5000,
        },
    }


@app.get("/api/assets/pdf/{filename}")
def get_pdf(filename: str) -> FileResponse:
    if "/" in filename or "\\" in filename or ".." in filename or not filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Invalid PDF filename.")
    target = (PDF_DIR / filename).resolve()
    if not target.exists() or target.parent != PDF_DIR:
        raise HTTPException(status_code=404, detail=f"PDF '{filename}' not found in {PDF_DIR}.")
    etag = _sha256_file(target)
    return FileResponse(
        path=target,
        media_type="application/pdf",
        headers={
            "Cache-Control": "no-cache",
            "ETag": f'"{etag}"',
            "Content-Disposition": f'inline; filename="{filename}"',
        },
    )


@app.get("/api/workspaces")
def list_workspaces() -> dict[str, Any]:
    return {"workspaces": db.list_workspaces()}


@app.post("/api/workspaces/{workspace_id}/events/bundle")
def push_event_bundle(workspace_id: str, body: EventBundleRequest) -> dict[str, Any]:
    result = bundler.process_bundle(
        workspace_id=workspace_id,
        actor_id=body.actorId,
        actor_name=body.actorName,
        owner_token=body.ownerToken,
        events=[e.model_dump() for e in body.events],
    )
    return result


@app.get("/api/workspaces/{workspace_id}/events/pull")
def pull_events(
    workspace_id: str,
    since_seq: int = Query(default=0, ge=0),
    doc: str | None = Query(default=None),
) -> dict[str, Any]:
    data = bundler.pull_bundled_events(workspace_id=workspace_id, since_seq=since_seq, doc_name=doc)
    data["pdfs"] = _list_pdfs()
    return data


@app.post("/api/client/cookie-sync")
def sync_client_cookie(body: CookieSyncRequest, response: Response) -> dict[str, Any]:
    """Echoes the compact reviewer phase/viewer/activity cookie via HTTP Set-Cookie."""
    response.set_cookie(
        key="pr_review_state",
        value=body.cookieValue,
        max_age=60 * 60 * 24 * 30,
        path="/",
        samesite="lax",
        httponly=False,
    )
    return {"saved": True, "bytes": len(body.cookieValue.encode("utf-8"))}


# Serve static client engine and raw assets pulled by the client-side compiler
app.mount("/engine", StaticFiles(directory=str(PUBLIC_DIR / "engine")), name="engine")
app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")


@app.get("/", response_class=HTMLResponse)
def index() -> HTMLResponse:
    html = (PUBLIC_DIR / "index.html").read_text(encoding="utf-8")
    return HTMLResponse(content=html, headers={"Cache-Control": "no-cache"})
