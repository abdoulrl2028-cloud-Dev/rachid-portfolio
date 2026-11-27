import json
from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import ProjectRow, SettingRow, utcnow
from app.schemas import ProjectIn, ResumeIn, SkillsIn


def _read(name: str) -> dict | list:
    path = Path(get_settings().content_path) / name
    return json.loads(path.read_text(encoding="utf-8"))


def seed(db: Session) -> None:
    count = db.scalar(select(func.count()).select_from(ProjectRow)) or 0
    if count == 0:
        for item in _read("projects.json"):
            checked = ProjectIn.model_validate(item)
            db.add(ProjectRow(slug=checked.slug, data=checked.model_dump(), updated_at=utcnow()))
    for key, filename, model in (
        ("resume", "resume.json", ResumeIn),
        ("skills", "skills.json", SkillsIn),
    ):
        if db.get(SettingRow, key) is None:
            checked = model.model_validate(_read(filename))
            db.add(SettingRow(key=key, data=checked.model_dump(), updated_at=utcnow()))
    db.commit()
