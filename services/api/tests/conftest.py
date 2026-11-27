import os
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
os.environ["SESSION_SECRET"] = "test-secret-value-0123456789"
os.environ["ADMIN_EMAIL"] = "admin@example.com"
os.environ["ADMIN_PASSWORD"] = "test-password-123"
os.environ["DATABASE_URL"] = "sqlite:///" + str(Path(tempfile.mkdtemp()) / "test.db")
os.environ["CONTENT_PATH"] = str(ROOT / "web" / "src" / "content")
os.environ["REDIS_URL"] = ""
os.environ["SMTP_HOST"] = ""
os.environ["CONTACT_TO"] = ""
os.environ["SMTP_FROM"] = ""
