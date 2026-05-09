from flask import Blueprint, request, jsonify
from app.models import db, AuthUser, User, UserRole, AnonymousProfile, Warning # 💡 YENİ: Warning eklendi
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import bcrypt
import random

auth_bp = Blueprint('auth_bp', __name__)

# ─────────────────────────────────────────
# POST /api/auth/register
# Sadece öğrenci kaydı. PDR ve admin DBeaver'dan elle eklenir.
# ─────────────────────────────────────────
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    email      = (data.get("email") or "").strip().lower()
    password   = data.get("password") or ""
    department = (data.get("department") or "").strip()
    year       = data.get("year")

    if not email or not password:
        return jsonify({"error": "Email ve şifre zorunludur."}), 400

    if not email.endswith("@istanbularel.edu.tr"):
        return jsonify({"error": "Sadece @istanbularel.edu.tr uzantılı e-posta kabul edilir."}), 400

    if len(password) < 8:
        return jsonify({"error": "Şifre en az 8 karakter olmalıdır."}), 400

    if not department:
        return jsonify({"error": "Bölüm zorunludur."}), 400

    try:
        grade_val = int(year)
        if grade_val not in [1, 2, 3, 4]:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "Sınıf 1-4 arasında olmalıdır."}), 400

    if AuthUser.query.filter_by(email=email).first():
        return jsonify({"error": "Bu e-posta adresi zaten kayıtlı."}), 409

    password_hash = bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    auth_user = AuthUser(email=email, password_hash=password_hash)
    db.session.add(auth_user)
    db.session.flush()

    user = User(
        auth_id=auth_user.id,
        role=UserRole.ogrenci,
        department=department,
        grade=grade_val
    )
    db.session.add(user)
    db.session.flush()

    anonymous_name = f"Kullanıcı_{random.randint(10000, 99999)}"

    while AnonymousProfile.query.filter_by(anonymous_name=anonymous_name).first():
        anonymous_name = f"Kullanıcı_{random.randint(10000, 99999)}"

    anon_profile = AnonymousProfile(
        user_id=user.id,
        anonymous_name=anonymous_name
    )
    db.session.add(anon_profile)

    db.session.commit()

    return jsonify({
        "message": "Kayıt başarılı.",
        "user_id": user.id,
        "anonymous_name": anonymous_name
    }), 201


# ─────────────────────────────────────────
# POST /api/auth/login
# Herkes aynı formdan giriş yapar.
# Backend role göre frontend yönlendirir.
# ─────────────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email ve şifre zorunludur."}), 400

    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "E-posta veya şifre hatalı."}), 401

    if not bcrypt.checkpw(
        password.encode("utf-8"),
        auth_user.password_hash.encode("utf-8")
    ):
        return jsonify({"error": "E-posta veya şifre hatalı."}), 401

    user = auth_user.user
    if not user:
        return jsonify({"error": "Kullanıcı profili bulunamadı."}), 500

    if user.is_banned:
        return jsonify({"error": "Hesabınız askıya alındı. PDR birimiyle iletişime geçin."}), 403

    anon = user.anonymous_profile

    token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Giriş başarılı.",
        "token": token,
        "user_id": user.id,
        "role": user.role.value,
        "department": user.department,
        "anonymous_name": anon.anonymous_name if anon else None
    }), 200


# ─────────────────────────────────────────
# GET /api/auth/me
# Token ile mevcut kullanıcı bilgilerini döndürür.
# ─────────────────────────────────────────
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    anon = user.anonymous_profile

    return jsonify({
        "user_id": user.id,
        "role": user.role.value,
        "department": user.department,
        "grade": user.grade,
        "anonymous_name": anon.anonymous_name if anon else None
    }), 200


# ─────────────────────────────────────────
# GET /api/auth/test
# API canlılık kontrolü
# ─────────────────────────────────────────
@auth_bp.route("/test", methods=["GET"])
def test():
    return jsonify({"message": "Auth route çalışıyor!"}), 200


# ─────────────────────────────────────────
# GET /api/auth/warnings/unread
# Kullanıcının okumadığı (is_read=False) ilk uyarıyı getirir.
# ─────────────────────────────────────────
@auth_bp.route("/warnings/unread", methods=["GET"])
@jwt_required()
def get_unread_warnings():
    user_id = int(get_jwt_identity())
    
    # Kullanıcının toplam aldığı uyarı sayısını bul (Kaç hakkı kaldığını göstermek için)
    total_warnings = Warning.query.filter_by(user_id=user_id).count()
    
    # Henüz okumadığı en eski uyarıyı getir
    unread_warning = Warning.query.filter_by(user_id=user_id, is_read=False).order_by(Warning.created_at.asc()).first()

    if not unread_warning:
        return jsonify({"has_unread": False, "total_warnings": total_warnings}), 200

    return jsonify({
        "has_unread": True,
        "warning": {
            "id": unread_warning.id,
            "reason": unread_warning.reason,
            "created_at": unread_warning.created_at.isoformat() if unread_warning.created_at else None
        },
        "total_warnings": total_warnings
    }), 200


# ─────────────────────────────────────────
# POST /api/auth/warnings/<id>/read
# Öğrenci uyarıyı okuduğunu onayladığında çalışır.
# ─────────────────────────────────────────
@auth_bp.route("/warnings/<int:warning_id>/read", methods=["POST"])
@jwt_required()
def mark_warning_read(warning_id):
    user_id = int(get_jwt_identity())
    warning = Warning.query.get(warning_id)

    if not warning or warning.user_id != user_id:
        return jsonify({"error": "Uyarı bulunamadı."}), 404

    warning.is_read = True
    db.session.commit()

    return jsonify({"message": "Uyarı okundu olarak işaretlendi."}), 200