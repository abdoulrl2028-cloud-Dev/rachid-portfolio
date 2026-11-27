from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    pass


def _engine():
    url = get_settings().database_url
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    return create_engine(url, connect_args=connect_args)


engine = _engine()
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    from app import models  # noqa: F401

    settings = get_settings()
    if settings.database_url.startswith("sqlite"):
        Path = __import__("pathlib").Path
        # Relative sqlite paths are resolved from the process cwd.
        if settings.database_url.startswith("sqlite:///./"):
            Path("data").mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)
