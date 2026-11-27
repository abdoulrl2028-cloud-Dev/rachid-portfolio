"""Runtime configuration. Secrets come from the environment, never from source."""

from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[3]
BANNED_PASSWORDS = {
    "change-this-password",
    "changeme",
    "password",
    "admin",
    "admin123",
}


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"
    trust_proxy: bool = False
    session_secret: str
    admin_email: str
    admin_password: str
    database_url: str = "sqlite:///./data/portfolio.db"
    redis_url: str = ""
    content_path: str = str(REPO_ROOT / "web" / "src" / "content")
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    contact_to: str = ""
    upload_dir: str = str(Path(__file__).resolve().parents[1] / "uploads")

    @field_validator("session_secret")
    @classmethod
    def secret_length(cls, value: str) -> str:
        if len(value) < 16:
            raise ValueError("SESSION_SECRET must be at least 16 characters")
        return value

    @field_validator("admin_password")
    @classmethod
    def password_strength(cls, value: str) -> str:
        if len(value) < 12 or value.lower() in BANNED_PASSWORDS:
            raise ValueError("ADMIN_PASSWORD must be at least 12 characters and not a known placeholder")
        return value

    @property
    def origins(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
