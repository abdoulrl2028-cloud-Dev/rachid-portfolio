"""Send contact mail only when SMTP is configured. Never invent a recipient."""

import smtplib
from email.message import EmailMessage

from app.config import get_settings


def send_contact(payload: dict) -> bool:
    settings = get_settings()
    if not (settings.smtp_host and settings.contact_to and settings.smtp_from):
        return False
    message = EmailMessage()
    message["Subject"] = f"Portfolio inquiry: {payload['service']}"
    message["From"] = settings.smtp_from
    message["To"] = settings.contact_to
    message["Reply-To"] = payload["email"]
    message.set_content(
        "\n".join(
            [
                f"Name: {payload['name']}",
                f"Email: {payload['email']}",
                f"Company: {payload['company'] or '-'}",
                f"Service: {payload['service']}",
                f"Budget: {payload['budget'] or '-'}",
                "",
                payload["description"],
            ]
        )
    )
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
        smtp.starttls()
        if settings.smtp_user:
            smtp.login(settings.smtp_user, settings.smtp_password)
        smtp.send_message(message)
    return True
