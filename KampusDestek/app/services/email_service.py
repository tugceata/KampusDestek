"""
KampusDestek - Email Servisi (Office365 SMTP)
"""

import smtplib
import os
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

logger = logging.getLogger(__name__)

SMTP_HOST     = "smtp.office365.com"
SMTP_PORT     = 587
SMTP_USER     = os.getenv("SMTP_USER", "")      
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")  
SENDER_NAME   = "KampüsDestek"


def _send_email(to_email: str, subject: str, html_content: str) -> bool:
    if not SMTP_USER or not SMTP_PASSWORD:
        logger.error("SMTP_USER veya SMTP_PASSWORD eksik!")
        return False

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"]    = f"{SENDER_NAME} <{SMTP_USER}>"
        msg["To"]      = to_email

        msg.attach(MIMEText(html_content, "html", "utf-8"))

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.sendmail(SMTP_USER, to_email, msg.as_string())

        logger.info(f"Email gonderildi: {to_email}")
        return True

    except smtplib.SMTPAuthenticationError:
        logger.error("SMTP kimlik dogrulama hatasi! Kullanici adi veya sifre yanlis.")
        return False
    except smtplib.SMTPException as e:
        logger.error(f"SMTP hatasi: {e}")
        return False
    except Exception as e:
        logger.error(f"Email gonderilemedi: {e}")
        return False


def send_verification_email(to_email: str, code: str) -> bool:
    subject = "KampüsDestek — E-posta Doğrulama Kodunuz"
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
        <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="color: #7c3aed; font-size: 24px; margin: 0;">KampüsDestek</h1>
            <p style="color: #64748b; font-size: 14px; margin-top: 8px;">Anonim Öğrenci Destek Platformu</p>
        </div>
        <h2 style="color: #1e293b; font-size: 20px;">E-posta Adresinizi Doğrulayın</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
            Kayıt işleminizi tamamlamak için aşağıdaki doğrulama kodunu girin:
        </p>
        <div style="background: #f1f5f9; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
            <span style="font-size: 40px; font-weight: bold; letter-spacing: 16px; color: #7c3aed; font-family: monospace;">
                {code}
            </span>
        </div>
        <p style="color: #64748b; font-size: 13px; text-align: center;">
            ⏱ Bu kod <strong>5 dakika</strong> geçerlidir.
        </p>
        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-top: 24px;">
            Bu işlemi siz yapmadıysanız bu e-postayı görmezden gelebilirsiniz.
        </p>
    </div>
    """
    return _send_email(to_email, subject, html)


def send_password_reset_email(to_email: str, code: str) -> bool:
    subject = "KampüsDestek — Şifre Sıfırlama Kodunuz"
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
        <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="color: #7c3aed; font-size: 24px; margin: 0;">KampüsDestek</h1>
            <p style="color: #64748b; font-size: 14px; margin-top: 8px;">Anonim Öğrenci Destek Platformu</p>
        </div>
        <h2 style="color: #1e293b; font-size: 20px;">Şifre Sıfırlama Talebi</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
            Şifrenizi sıfırlamak için aşağıdaki kodu kullanın:
        </p>
        <div style="background: #fef3c7; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0; border: 2px solid #fbbf24;">
            <span style="font-size: 40px; font-weight: bold; letter-spacing: 16px; color: #d97706; font-family: monospace;">
                {code}
            </span>
        </div>
        <p style="color: #64748b; font-size: 13px; text-align: center;">
            ⏱ Bu kod <strong>5 dakika</strong> geçerlidir.
        </p>
        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-top: 24px;">
            Bu talebi siz oluşturmadıysanız şifreniz değiştirilmeyecektir.
        </p>
    </div>
    """
    return _send_email(to_email, subject, html)