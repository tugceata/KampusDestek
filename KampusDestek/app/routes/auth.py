"""
KampusDestek - Kimlik Dogrulama Modulu
"""

from flask import Blueprint, request, jsonify
from app.models import db, AuthUser, User, UserRole, AnonymousProfile, Warning, ForumPost, ForumComment, MoodEntry, VerificationCode
from app.services.email_service import send_verification_email, send_password_reset_email
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import date, timedelta, datetime, timezone
import bcrypt
import random
import secrets

auth_bp = Blueprint('auth_bp', __name__)

# Gecerli Bolum Listesi (Arel Universitesi)
DEPARTMENTS = [
    "Bilgisayar Mühendisliği",
    "Bilgisayar Mühendisliği (İngilizce)",
    "Yazılım Mühendisliği",
    "Elektrik-Elektronik Mühendisliği",
    "Elektrik-Elektronik Mühendisliği (İngilizce)",
    "Biyomedikal Mühendisliği",
    "Endüstri Mühendisliği (İngilizce)",
    "İnşaat Mühendisliği",
    "Makine Mühendisliği",
    "Mimarlık",
    "İç Mimarlık",
    "Psikoloji",
    "Sosyoloji",
    "Türk Dili ve Edebiyatı",
    "İngiliz Dili ve Edebiyatı",
    "İngilizce Mütercim ve Tercümanlık",
    "Moleküler Biyoloji ve Genetik (İngilizce)",
    "Bilgi Güvenliği Teknolojisi",
    "İşletme",
    "İşletme (İngilizce)",
    "Finans ve Bankacılık",
    "Muhasebe ve Finans Yönetimi",
    "Lojistik Yönetimi",
    "Havacılık Yönetimi",
    "Uluslararası İlişkiler",
    "Uluslararası İlişkiler (İngilizce)",
    "Uluslararası Ticaret ve Finansman (İngilizce)",
    "Siyaset Bilimi ve Kamu Yönetimi",
    "Yönetim Bilişim Sistemleri",
    "Gazetecilik",
    "Halkla İlişkiler ve Reklamcılık",
    "Sinema ve Televizyon",
    "Yeni Medya ve İletişim",
    "Görsel İletişim Tasarımı",
    "Grafik Tasarımı",
    "Çizgi Film ve Animasyon",
    "Gastronomi ve Mutfak Sanatları",
    "Hemşirelik",
    "Fizyoterapi ve Rehabilitasyon",
    "Beslenme ve Diyetetik",
    "Çocuk Gelişimi",
    "Sağlık Yönetimi",
    "Sosyal Hizmet",
    "Tıp",
    "MYO - Ağız ve Diş Sağlığı",
    "MYO - Anestezi",
    "MYO - Aşçılık",
    "MYO - Bankacılık ve Sigortacılık",
    "MYO - Bilgisayar Destekli Tasarım ve Animasyon",
    "MYO - Bilgisayar Programcılığı",
    "MYO - Biyomedikal Cihaz Teknolojisi",
    "MYO - CNC Programlama ve Operatörlüğü",
    "MYO - Çocuk Gelişimi",
    "MYO - Dış Ticaret",
    "MYO - Diş Protez Teknolojisi",
    "MYO - Eczane Hizmetleri",
    "MYO - Elektrik Enerjisi Üretim İletim ve Dağıtımı",
    "MYO - Elektronik Teknolojisi",
    "MYO - Fizyoterapi",
    "MYO - Grafik Tasarımı",
    "MYO - İlk ve Acil Yardım",
    "MYO - İmalat Yürütme Sistemleri Operatörlüğü",
    "MYO - İnsan Kaynakları Yönetimi",
    "MYO - İş Sağlığı ve Güvenliği",
    "MYO - İşletme Yönetimi",
    "MYO - Karbon Yönetimi Teknikerliği",
    "MYO - Kurumsal Bilişim Uzmanlığı",
    "MYO - Lojistik",
    "MYO - Mahkeme Büro Hizmetleri",
    "MYO - Mekatronik",
    "MYO - Mimari Restorasyon",
    "MYO - Moda Tasarımı",
    "MYO - Muhasebe ve Vergi Uygulamaları",
    "MYO - Optisyenlik",
    "MYO - Oyun Geliştirme ve Programlama",
    "MYO - Sivil Hava Ulaştırma İşletmeciliği",
    "MYO - Sivil Havacılık Kabin Hizmetleri",
    "MYO - Su ve Atık Yönetimi Teknikerliği",
    "MYO - Tıbbi Dokümantasyon ve Sekreterlik",
    "MYO - Tıbbi Görüntüleme Teknikleri",
    "MYO - Tıbbi Laboratuvar Teknikleri",
    "MYO - Tıbbi Veri İşleme Teknikerliği",
    "MYO - Turist Rehberliği",
    "MYO - Uçak Teknolojisi",
    "MYO - Yapı Tesisat Teknolojisi",
    "MYO - Yaşlı Bakımı",
    "Diğer",
]


def _generate_code() -> str:
    """6 haneli güvenli rastgele kod üret."""
    return str(secrets.randbelow(900000) + 100000)


def _invalidate_old_codes(email: str, code_type: str):
    """Aynı email ve tip için önceki kullanılmamış kodları sil."""
    VerificationCode.query.filter_by(
        email=email,
        code_type=code_type,
        is_used=False
    ).delete()


@auth_bp.route("/departments", methods=["GET"])
def get_departments():
    """Frontend'in bolum listesini cekmesi icin endpoint."""
    return jsonify({"departments": DEPARTMENTS}), 200


# ─────────────────────────────────────────
# POST /api/auth/register
# ─────────────────────────────────────────
@auth_bp.route("/register", methods=["POST"])
def register():
    data       = request.get_json()
    email      = (data.get("email") or "").strip().lower()
    password   = data.get("password") or ""
    department = (data.get("department") or "").strip()
    year       = data.get("year")

    if not email or not password:
        return jsonify({"error": "Email ve sifre zorunludur."}), 400

    if not email.endswith("@istanbularel.edu.tr"):
        return jsonify({"error": "Sadece @istanbularel.edu.tr uzantili e-posta kabul edilir."}), 400

    if len(password) < 8:
        return jsonify({"error": "Sifre en az 8 karakter olmalidir."}), 400

    if not department:
        return jsonify({"error": "Bolum zorunludur."}), 400

    # 🆕 EKLENDİ: Gelen bölümün listede olup olmadığını kontrol ediyoruz
    if department not in DEPARTMENTS:
        return jsonify({"error": "Gecersiz bolum. Lutfen listeden seciniz."}), 400

    try:
        grade_val = int(year)
        if grade_val not in [1, 2, 3, 4]:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "Sinif 1-4 arasinda olmalidir."}), 400

    existing = AuthUser.query.filter_by(email=email).first()

    if existing:
        if not existing.email_verified:
            # Kayıtlı ama doğrulanmamış: yeni kod gönder
            _invalidate_old_codes(email, "register")
            code = _generate_code()
            db.session.add(VerificationCode(
                email=email, code=code, code_type="register",
                expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
            ))
            db.session.commit()
            send_verification_email(email, code)
            return jsonify({
                "message": "Dogrulama kodu tekrar gonderildi.",
                "email": email,
                "requires_verification": True
            }), 200
        return jsonify({"error": "Bu e-posta adresi zaten kayitli."}), 409

    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    auth_user = AuthUser(email=email, password_hash=password_hash, email_verified=False)
    db.session.add(auth_user)
    db.session.flush()

    user = User(auth_id=auth_user.id, role=UserRole.ogrenci, department=department, grade=grade_val)
    db.session.add(user)
    db.session.flush()

    anonymous_name = f"Kullanici_{random.randint(10000, 99999)}"
    while AnonymousProfile.query.filter_by(anonymous_name=anonymous_name).first():
        anonymous_name = f"Kullanici_{random.randint(10000, 99999)}"

    db.session.add(AnonymousProfile(user_id=user.id, anonymous_name=anonymous_name))

    # Doğrulama kodu
    code = _generate_code()
    db.session.add(VerificationCode(
        email=email, code=code, code_type="register",
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
    ))
    db.session.commit()

    email_sent = send_verification_email(email, code)

    return jsonify({
        "message": "Kayit basarili. Dogrulama kodu gonderildi.",
        "email": email,
        "requires_verification": True,
        "email_sent": email_sent
    }), 201


# ─────────────────────────────────────────
# POST /api/auth/verify-email
# ─────────────────────────────────────────
@auth_bp.route("/verify-email", methods=["POST"])
def verify_email():
    data  = request.get_json()
    email = (data.get("email") or "").strip().lower()
    code  = (data.get("code") or "").strip()

    if not email or not code:
        return jsonify({"error": "Email ve kod zorunludur."}), 400

    verification = VerificationCode.query.filter_by(
        email=email, code=code, code_type="register", is_used=False
    ).order_by(VerificationCode.created_at.desc()).first()

    if not verification:
        return jsonify({"error": "Gecersiz kod. Lutfen tekrar deneyin."}), 400

    if verification.is_expired():
        return jsonify({"error": "Kodun suresi dolmus. Yeni kod talep edin."}), 400

    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "Hesap bulunamadi."}), 404

    auth_user.email_verified = True
    verification.is_used = True
    db.session.commit()

    return jsonify({"message": "E-posta basariyla dogrulandi. Giris yapabilirsiniz."}), 200


# ─────────────────────────────────────────
# POST /api/auth/resend-verification
# ─────────────────────────────────────────
@auth_bp.route("/resend-verification", methods=["POST"])
def resend_verification():
    data  = request.get_json()
    email = (data.get("email") or "").strip().lower()

    if not email:
        return jsonify({"error": "Email zorunludur."}), 400

    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "Bu email ile kayitli hesap bulunamadi."}), 404

    if auth_user.email_verified:
        return jsonify({"error": "Bu hesap zaten dogrulanmis."}), 400

    # Rate limit (2 dk içinde tekrar kod isteme)
    recent = VerificationCode.query.filter_by(
        email=email, code_type="register", is_used=False
    ).order_by(VerificationCode.created_at.desc()).first()

    if recent and not recent.is_expired():
        seconds_since = (datetime.now(timezone.utc) - recent.created_at).total_seconds()
        if seconds_since < 120:
            return jsonify({
                "error": "Cok sik kod talep ediyorsunuz. Lutfen bekleyin.",
                "retry_after_seconds": int(120 - seconds_since)
            }), 429

    _invalidate_old_codes(email, "register")
    code = _generate_code()
    db.session.add(VerificationCode(
        email=email, code=code, code_type="register",
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
    ))
    db.session.commit()

    send_verification_email(email, code)
    return jsonify({"message": "Dogrulama kodu tekrar gonderildi."}), 200


# ─────────────────────────────────────────
# POST /api/auth/login
# ─────────────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    data     = request.get_json()
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email ve sifre zorunludur."}), 400

    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "E-posta veya sifre hatali."}), 401

    if not bcrypt.checkpw(password.encode("utf-8"), auth_user.password_hash.encode("utf-8")):
        return jsonify({"error": "E-posta veya sifre hatali."}), 401

    if not auth_user.email_verified:
        return jsonify({
            "error": "E-posta adresiniz dogrulanmamis.",
            "requires_verification": True,
            "email": email
        }), 403

    user = auth_user.user
    if not user:
        return jsonify({"error": "Kullanici profili bulunamadi."}), 500

    if user.is_banned:
        return jsonify({"error": "Hesabiniz askiya alindi. PDR birimiyle iletisime gecin."}), 403

    anon  = user.anonymous_profile
    token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Giris basarili.",
        "token": token,
        "user_id": user.id,
        "role": user.role.value,
        "department": user.department,
        "anonymous_name": anon.anonymous_name if anon else None
    }), 200


# ─────────────────────────────────────────
# POST /api/auth/forgot-password
# ─────────────────────────────────────────
@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data  = request.get_json()
    email = (data.get("email") or "").strip().lower()

    if not email:
        return jsonify({"error": "Email zorunludur."}), 400

    auth_user = AuthUser.query.filter_by(email=email).first()

    # Güvenlik: hesap var ya da yok, aynı yanıtı dön (enumeration koruma)
    if not auth_user:
        return jsonify({"error": "Bu e-posta adresi sistemde kayıtlı değil."}), 404

    if not auth_user.email_verified:
        return jsonify({"error": "Bu hesap henüz doğrulanmamış. Önce e-posta doğrulaması yapın."}), 400

    _invalidate_old_codes(email, "reset")
    code = _generate_code()
    db.session.add(VerificationCode(
        email=email, code=code, code_type="reset",
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
    ))
    db.session.commit()

    send_password_reset_email(email, code)
    return jsonify({"message": "Emailiniz kayitliysa sifirlama kodu gonderildi."}), 200


# ─────────────────────────────────────────
# POST /api/auth/reset-password
# ─────────────────────────────────────────
@auth_bp.route("/reset-password", methods=["POST"])
def reset_password():
    data         = request.get_json()
    email        = (data.get("email") or "").strip().lower()
    code         = (data.get("code") or "").strip()
    new_password = data.get("new_password") or ""

    if not email or not code or not new_password:
        return jsonify({"error": "Email, kod ve yeni sifre zorunludur."}), 400

    if len(new_password) < 8:
        return jsonify({"error": "Sifre en az 8 karakter olmalidir."}), 400

    verification = VerificationCode.query.filter_by(
        email=email, code=code, code_type="reset", is_used=False
    ).order_by(VerificationCode.created_at.desc()).first()

    if not verification:
        return jsonify({"error": "Gecersiz kod."}), 400

    if verification.is_expired():
        return jsonify({"error": "Kodun suresi dolmus. Yeni kod talep edin."}), 400

    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "Hesap bulunamadi."}), 404

    auth_user.password_hash = bcrypt.hashpw(new_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    verification.is_used = True
    db.session.commit()

    return jsonify({"message": "Sifreniz basariyla guncellendi. Giris yapabilirsiniz."}), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404
    anon = user.anonymous_profile
    return jsonify({
        "user_id": user.id, "role": user.role.value, "department": user.department,
        "grade": user.grade, "anonymous_name": anon.anonymous_name if anon else None
    }), 200


@auth_bp.route("/warnings/unread", methods=["GET"])
@jwt_required()
def get_unread_warnings():
    user_id = int(get_jwt_identity())
    total_warnings = Warning.query.filter_by(user_id=user_id).count()
    unread_warning = Warning.query.filter_by(user_id=user_id, is_read=False).order_by(Warning.created_at.asc()).first()
    if not unread_warning:
        return jsonify({"has_unread": False, "total_warnings": total_warnings}), 200
    return jsonify({
        "has_unread": True,
        "warning": {
            "id": unread_warning.id, "reason": unread_warning.reason,
            "created_at": unread_warning.created_at.isoformat() if unread_warning.created_at else None
        },
        "total_warnings": total_warnings
    }), 200


@auth_bp.route("/warnings/<int:warning_id>/read", methods=["POST"])
@jwt_required()
def mark_warning_read(warning_id):
    user_id = int(get_jwt_identity())
    warning = Warning.query.get(warning_id)
    if not warning or warning.user_id != user_id:
        return jsonify({"error": "Uyari bulunamadi."}), 404
    warning.is_read = True
    db.session.commit()
    return jsonify({"message": "Uyari okundu olarak isaretlendi."}), 200


@auth_bp.route("/profile-summary", methods=["GET"])
@jwt_required()
def profile_summary():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    anon_profile  = user.anonymous_profile
    user_posts    = ForumPost.query.filter_by(user_id=user.id, is_deleted=False).order_by(ForumPost.created_at.desc()).all()
    user_comments = ForumComment.query.filter_by(user_id=user.id, is_deleted=False).order_by(ForumComment.created_at.desc()).all()
    total_moods   = MoodEntry.query.filter_by(user_id=user.id).count()

    mood_dates = db.session.query(MoodEntry.entry_date).filter_by(user_id=user.id).order_by(MoodEntry.entry_date.desc()).all()
    streak = 0
    if mood_dates:
        unique_dates = sorted(list(set([d[0] for d in mood_dates])), reverse=True)
        today = date.today()
        if unique_dates[0] == today or unique_dates[0] == today - timedelta(days=1):
            streak = 1
            current_date = unique_dates[0]
            for i in range(1, len(unique_dates)):
                if unique_dates[i] == current_date - timedelta(days=1):
                    streak += 1
                    current_date = unique_dates[i]
                else:
                    break

    seven_days_ago = date.today() - timedelta(days=6)
    weekly_entries = MoodEntry.query.filter(
        MoodEntry.user_id == user.id, MoodEntry.entry_date >= seven_days_ago
    ).order_by(MoodEntry.entry_date.asc()).all()

    weekly_data    = [{"mood_value": e.mood_value, "entry_date": str(e.entry_date)} for e in weekly_entries]
    posts_data     = [{"id": p.id, "content": p.content, "category": p.category.value if p.category else "duyuru", "upvote_count": p.upvote_count, "comment_count": p.comment_count, "created_at": p.created_at.isoformat() if p.created_at else None} for p in user_posts]
    comments_data  = [{"id": c.id, "post_id": c.post_id, "content": c.content, "created_at": c.created_at.isoformat() if c.created_at else None} for c in user_comments]
    earned_badges  = [b for b in (user.earned_badges or "").split(",") if b]
    visible_badges = [b for b in (user.visible_badges or "").split(",") if b]

    return jsonify({
        "user_info": {
            "anonymous_name": anon_profile.anonymous_name if anon_profile else "Gizli Kullanici",
            "department": user.department, "grade": user.grade,
            "avatar_id": user.avatar_id or "default-student",
            "earned_badges": earned_badges, "visible_badges": visible_badges
        },
        "stats": {"total_posts": len(user_posts), "total_comments": len(user_comments), "total_moods": total_moods, "mood_streak": streak},
        "posts": posts_data, "comments": comments_data, "weekly_moods": weekly_data
    }), 200


@auth_bp.route("/test", methods=["GET"])
def test():
    return jsonify({"message": "Auth route calisiyor!"}), 200