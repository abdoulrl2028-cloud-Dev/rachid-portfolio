"""Portfolio API: public catalog, contact inbox, and authenticated admin writes."""

import time
from contextlib import asynccontextmanager
from pathlib import Path
from uuid import uuid4

from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.config import get_settings
from app.db import SessionLocal, get_db, init_db
from app.mailer import send_contact
from app.models import MessageRow, ProjectRow, SettingRow, utcnow
from app.schemas import ContactIn, LoginIn, ProjectIn, ResumeIn, SkillsIn
from app.security import allow, client_ip, issue_token, require_admin, same_secret
from app.seed import seed


def prepare() -> None:
    init_db()
    db = SessionLocal()
    try:
        seed(db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    prepare()
    yield


app = FastAPI(title="Rachid Portfolio API", docs_url=None, redoc_url=None, lifespan=lifespan)
settings = get_settings()
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
    if request.url.path.startswith("/uploads"):
        response.headers["Content-Security-Policy"] = "default-src 'none'; sandbox"
    return response


prepare()


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}


@app.post("/api/auth/login")
def login(body: LoginIn, request: Request) -> dict:
    if not allow(f"login:{client_ip(request)}", 8, 15 * 60):
        raise HTTPException(status_code=429, detail="rate_limited")
    current = get_settings()
    email_ok = same_secret(body.email.lower(), current.admin_email.lower())
    password_ok = same_secret(body.password, current.admin_password)
    if not (email_ok and password_ok):
        raise HTTPException(status_code=401, detail="invalid_credentials")
    return {"token": issue_token(current.admin_email)}


@app.get("/api/auth/me")
def me(admin: str = Depends(require_admin)) -> dict:
    return {"email": admin}


@app.get("/api/projects")
def list_projects(db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(ProjectRow).order_by(ProjectRow.slug)).all()
    return [row.data for row in rows]


@app.get("/api/projects/{slug}")
def get_project(slug: str, db: Session = Depends(get_db)) -> dict:
    row = db.get(ProjectRow, slug)
    if row is None:
        raise HTTPException(status_code=404, detail="not_found")
    return row.data


@app.post("/api/projects", status_code=201)
def create_project(
    body: ProjectIn,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    if db.get(ProjectRow, body.slug) is not None:
        raise HTTPException(status_code=409, detail="slug_exists")
    row = ProjectRow(slug=body.slug, data=body.model_dump(), updated_at=utcnow())
    db.add(row)
    db.commit()
    return row.data


@app.put("/api/projects/{slug}")
def update_project(
    slug: str,
    body: ProjectIn,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    row = db.get(ProjectRow, slug)
    if row is None:
        raise HTTPException(status_code=404, detail="not_found")
    if body.slug != slug and db.get(ProjectRow, body.slug) is not None:
        raise HTTPException(status_code=409, detail="slug_exists")
    if body.slug != slug:
        db.delete(row)
        db.flush()
        row = ProjectRow(slug=body.slug, data=body.model_dump(), updated_at=utcnow())
        db.add(row)
    else:
        row.data = body.model_dump()
        flag_modified(row, "data")
        row.updated_at = utcnow()
    db.commit()
    return row.data


@app.delete("/api/projects/{slug}", status_code=204)
def delete_project(
    slug: str,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(ProjectRow, slug)
    if row is None:
        raise HTTPException(status_code=404, detail="not_found")
    db.delete(row)
    db.commit()


@app.post("/api/contact")
def contact(body: ContactIn, request: Request, db: Session = Depends(get_db)) -> dict:
    if body.company_website:
        raise HTTPException(status_code=400, detail="rejected")
    now_ms = int(time.time() * 1000)
    age = now_ms - body.started_at
    if age < 1500 or age > 2 * 60 * 60 * 1000:
        raise HTTPException(status_code=400, detail="invalid_timing")
    ip = client_ip(request)
    if not allow(f"contact-ip:{ip}", 5, 3600) or not allow(f"contact-mail:{body.email.lower()}", 5, 3600):
        raise HTTPException(status_code=429, detail="rate_limited")
    payload = body.model_dump(exclude={"company_website", "started_at"})
    db.add(MessageRow(data=payload, read=False, created_at=utcnow()))
    db.commit()
    emailed = False
    try:
        emailed = send_contact(payload)
    except Exception:
        emailed = False
    return {"ok": True, "stored": True, "emailed": emailed}


@app.get("/api/messages")
def list_messages(_: str = Depends(require_admin), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(MessageRow).order_by(MessageRow.created_at.desc())).all()
    return [
        {"id": row.id, "read": row.read, "created_at": row.created_at.isoformat(), **row.data}
        for row in rows
    ]


@app.patch("/api/messages/{message_id}")
def update_message(
    message_id: int,
    _: str = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    row = db.get(MessageRow, message_id)
    if row is None:
        raise HTTPException(status_code=404, detail="not_found")
    row.read = True
    db.commit()
    return {"id": row.id, "read": True}


@app.get("/api/resume")
def get_resume(db: Session = Depends(get_db)) -> dict:
    row = db.get(SettingRow, "resume")
    if row is None:
        raise HTTPException(status_code=404, detail="not_found")
    return row.data


@app.put("/api/resume")
def put_resume(body: ResumeIn, _: str = Depends(require_admin), db: Session = Depends(get_db)) -> dict:
    row = db.get(SettingRow, "resume")
    data = body.model_dump()
    if row is None:
        row = SettingRow(key="resume", data=data, updated_at=utcnow())
        db.add(row)
    else:
        row.data = data
        row.updated_at = utcnow()
    db.commit()
    return data


@app.get("/api/skills")
def get_skills(db: Session = Depends(get_db)) -> dict:
    row = db.get(SettingRow, "skills")
    if row is None:
        raise HTTPException(status_code=404, detail="not_found")
    return row.data


@app.put("/api/skills")
def put_skills(body: SkillsIn, _: str = Depends(require_admin), db: Session = Depends(get_db)) -> dict:
    row = db.get(SettingRow, "skills")
    data = body.model_dump()
    if row is None:
        row = SettingRow(key="skills", data=data, updated_at=utcnow())
        db.add(row)
    else:
        row.data = data
        row.updated_at = utcnow()
    db.commit()
    return data


@app.post("/api/uploads")
async def upload(
    file: UploadFile = File(...),
    _: str = Depends(require_admin),
) -> dict:
    allowed = {
        "image/png": ".png",
        "image/jpeg": ".jpg",
        "image/webp": ".webp",
        "video/mp4": ".mp4",
    }
    extension = allowed.get(file.content_type or "")
    if extension is None:
        raise HTTPException(status_code=400, detail="unsupported_type")
    data = await file.read()
    if len(data) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="file_too_large")
    name = f"{uuid4().hex}{extension}"
    target = Path(get_settings().upload_dir) / name
    target.write_bytes(data)
    return {"url": f"/uploads/{name}"}
