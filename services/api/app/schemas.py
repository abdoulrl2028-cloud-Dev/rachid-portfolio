from urllib.parse import urlparse

from pydantic import BaseModel, EmailStr, Field, field_validator

CATEGORIES = {
    "backend",
    "frontend",
    "fullstack",
    "unity",
    "unreal",
    "mobile",
    "ai",
    "devops",
    "security",
}
STATUSES = {"public", "prototype", "study", "planned", "undocumented", "in_development"}
SERVICES = {"backend", "frontend", "fullstack", "unity", "unreal", "mobile", "ai", "consulting"}
GITHUB_PREFIX = "https://github.com/abdoulrl2028-cloud-Dev/"


class Localized(BaseModel):
    en: str = Field(min_length=1, max_length=1200)
    pt: str = Field(min_length=1, max_length=1200)
    fr: str = Field(min_length=1, max_length=1200)


class ProjectIn(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=80)
    title: str = Field(min_length=2, max_length=120)
    category: str
    tags: list[str] = Field(min_length=1, max_length=9)
    status: str
    featured: bool = False
    technologies: list[str] = Field(min_length=1, max_length=16)
    github: str | None = None
    demo: str | None = None
    trailer: str | None = None
    image: str | None = None
    summary: Localized
    architecture: Localized | None = None
    features: Localized | None = None
    challenges: Localized | None = None
    tests: Localized | None = None
    gameplay: Localized | None = None
    systems: Localized | None = None
    platforms: Localized | None = None
    disclaimer: Localized | None = None

    @field_validator("category")
    @classmethod
    def category_ok(cls, value: str) -> str:
        if value not in CATEGORIES:
            raise ValueError("unknown category")
        return value

    @field_validator("status")
    @classmethod
    def status_ok(cls, value: str) -> str:
        if value not in STATUSES:
            raise ValueError("unknown status")
        return value

    @field_validator("tags")
    @classmethod
    def tags_ok(cls, value: list[str]) -> list[str]:
        if any(item not in CATEGORIES for item in value):
            raise ValueError("unknown tag")
        return value

    @field_validator("technologies")
    @classmethod
    def tech_ok(cls, value: list[str]) -> list[str]:
        cleaned = [item.strip() for item in value if item.strip()]
        if not cleaned or any(len(item) > 40 for item in cleaned):
            raise ValueError("invalid technology")
        return cleaned

    @field_validator("github")
    @classmethod
    def github_ok(cls, value: str | None) -> str | None:
        if value in (None, ""):
            return None
        if not value.startswith(GITHUB_PREFIX):
            raise ValueError("github url must belong to the public profile")
        return value

    @field_validator("demo", "trailer", "image")
    @classmethod
    def link_ok(cls, value: str | None) -> str | None:
        if value in (None, ""):
            return None
        if value.startswith("/uploads/") and ".." not in value:
            return value
        parsed = urlparse(value)
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError("only https urls are accepted")
        return value


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    company: str = Field(default="", max_length=120)
    service: str
    budget: str = Field(default="", max_length=80)
    description: str = Field(min_length=20, max_length=4000)
    company_website: str = ""
    started_at: int

    @field_validator("service")
    @classmethod
    def service_ok(cls, value: str) -> str:
        if value not in SERVICES:
            raise ValueError("unknown service")
        return value

    @field_validator("name", "company", "budget", "description")
    @classmethod
    def trim(cls, value: str) -> str:
        return value.strip()


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class ResumeEntry(BaseModel):
    title: Localized
    organization: Localized
    period: Localized
    details: Localized


class ResumeIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    location: Localized
    githubBio: str = Field(min_length=2, max_length=500)
    education: list[ResumeEntry] = Field(default_factory=list, max_length=20)
    certifications: list[ResumeEntry] = Field(default_factory=list, max_length=30)
    experience: list[ResumeEntry] = Field(default_factory=list, max_length=30)


class SkillItem(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    evidence: str

    @field_validator("evidence")
    @classmethod
    def evidence_ok(cls, value: str) -> str:
        if value not in {"practiced", "study", "portfolio", "planned"}:
            raise ValueError("unknown evidence")
        return value


class SkillGroup(BaseModel):
    id: str
    items: list[SkillItem] = Field(max_length=24)

    @field_validator("id")
    @classmethod
    def group_ok(cls, value: str) -> str:
        if value not in CATEGORIES:
            raise ValueError("unknown group")
        return value


class SkillsIn(BaseModel):
    groups: list[SkillGroup] = Field(min_length=1, max_length=12)
