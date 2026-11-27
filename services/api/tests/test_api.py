import time

from fastapi.testclient import TestClient

from app.main import app

DEMOS = {
    "https://devjobs-peach-six.vercel.app",
    "https://mobile-digital-products.vercel.app",
    "https://abdoulrl2028-cloud-dev.github.io/meu-site-empresa/",
}
GITHUB = "https://github.com/abdoulrl2028-cloud-Dev/"

client = TestClient(app)


def test_health_and_catalog_are_honest():
    assert client.get("/api/health").json() == {"ok": True}
    projects = client.get("/api/projects").json()
    assert len(projects) >= 40
    slugs = {item["slug"] for item in projects}
    assert "devjobs" in slugs
    assert "forest-cinematic-game" in slugs
    for item in projects:
        assert item["trailer"] is None
        assert item["image"] is None
        assert item["demo"] is None or item["demo"] in DEMOS
        if item["github"] is not None:
            assert item["github"].startswith(GITHUB)
        if item["status"] == "planned":
            assert item["github"] is None
            assert item["demo"] is None
            assert "Planned" in item["summary"]["en"] or "Planejado" in item["summary"]["pt"]
    burkina = next(item for item in projects if item["slug"] == "burkina-faso-services")
    assert "government" in burkina["disclaimer"]["en"]
    assert "governo" in burkina["disclaimer"]["pt"]
    assert "gouvernement" in burkina["disclaimer"]["fr"]


def test_contact_validation_and_storage():
    too_fast = {
        "name": "Ada Lovelace",
        "email": "ada@example.com",
        "company": "Analytical",
        "service": "backend",
        "budget": "",
        "description": "We need a REST API with authentication for an internal tool.",
        "company_website": "",
        "started_at": int(time.time() * 1000),
    }
    assert client.post("/api/contact", json=too_fast).status_code == 400
    honeypot = {**too_fast, "company_website": "https://spam.example", "started_at": int(time.time() * 1000) - 5000}
    assert client.post("/api/contact", json=honeypot).status_code == 400
    invalid = {**too_fast, "email": "not-an-email", "started_at": int(time.time() * 1000) - 5000}
    assert client.post("/api/contact", json=invalid).status_code == 422
    ok = {**too_fast, "started_at": int(time.time() * 1000) - 5000}
    saved = client.post("/api/contact", json=ok)
    assert saved.status_code == 200
    body = saved.json()
    assert body == {"ok": True, "stored": True, "emailed": False}
    assert client.get("/api/messages").status_code == 401


def test_admin_session_protects_writes():
    assert client.post("/api/auth/login", json={"email": "admin@example.com", "password": "wrong-password-1"}).status_code == 401
    login = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "test-password-123"})
    assert login.status_code == 200
    token = login.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/api/auth/me", headers=headers).json()["email"] == "admin@example.com"
    assert client.get("/api/messages").status_code == 401
    sent = client.post(
        "/api/contact",
        json={
            "name": "Grace Hopper",
            "email": "grace@example.com",
            "company": "Navy",
            "service": "consulting",
            "budget": "to discuss",
            "description": "We want a consultation about a backend and a deployment plan.",
            "company_website": "",
            "started_at": int(time.time() * 1000) - 5000,
        },
    )
    assert sent.status_code == 200
    messages = client.get("/api/messages", headers=headers)
    assert messages.status_code == 200
    assert any(item["email"] == "grace@example.com" for item in messages.json())
    created = client.post(
        "/api/projects",
        headers=headers,
        json={
            "slug": "sample-api",
            "title": "Sample API",
            "category": "backend",
            "tags": ["backend"],
            "status": "in_development",
            "featured": False,
            "technologies": ["Python"],
            "github": None,
            "demo": None,
            "trailer": None,
            "image": None,
            "summary": {"en": "Work in progress.", "pt": "Trabalho em progresso.", "fr": "Travail en cours."},
            "architecture": None,
            "features": None,
            "challenges": None,
            "tests": None,
            "gameplay": None,
            "systems": None,
            "platforms": None,
            "disclaimer": None,
        },
    )
    assert created.status_code == 201
    assert client.delete("/api/projects/sample-api").status_code == 401
    assert client.delete("/api/projects/sample-api", headers=headers).status_code == 204
    blocked = client.post(
        "/api/projects",
        headers=headers,
        json={
            "slug": "fake-link",
            "title": "Fake Link",
            "category": "backend",
            "tags": ["backend"],
            "status": "public",
            "featured": False,
            "technologies": ["Python"],
            "github": "https://github.com/someone-else/project",
            "summary": {"en": "Nope.", "pt": "Não.", "fr": "Non."},
        },
    )
    assert blocked.status_code == 422
