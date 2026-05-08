from flask import Blueprint, request, jsonify
from app.models import db, AuthUser, User, UserRole, AnonymousProfile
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

    # 1) Email ve şifre zorunlu
    if not email or not password:
        return jsonify({"error": "Email ve şifre zorunludur."}), 400

    # 2) Sadece @istanbularel.edu.tr kabul edilir
    if not email.endswith("@istanbularel.edu.tr"):
        return jsonify({"error": "Sadece @istanbularel.edu.tr uzantılı e-posta kabul edilir."}), 400

    # 3) Şifre en az 8 karakter
    if len(password) < 8:
        return jsonify({"error": "Şifre en az 8 karakter olmalıdır."}), 400

    # 4) Bölüm ve sınıf zorunlu (öğrenci için)
    if not department:
        return jsonify({"error": "Bölüm zorunludur."}), 400

    try:
        grade_val = int(year)
        if grade_val not in [1, 2, 3, 4]:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "Sınıf 1-4 arasında olmalıdır."}), 400

    # 5) Email daha önce kayıtlı mı?
    if AuthUser.query.filter_by(email=email).first():
        return jsonify({"error": "Bu e-posta adresi zaten kayıtlı."}), 409

    # 6) Şifre hashleme
    password_hash = bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    # 7) AuthUser oluştur
    auth_user = AuthUser(email=email, password_hash=password_hash)
    db.session.add(auth_user)
    db.session.flush()

    # 8) User profili oluştur (herkes öğrenci)
    user = User(
        auth_id=auth_user.id,
        role=UserRole.ogrenci,
        department=department,
        grade=grade_val
    )
    db.session.add(user)
    db.session.flush()

    # 9) Anonim profil oluştur (sistem otomatik atar)
    anonymous_name = f"Kullanıcı_{random.randint(10000, 99999)}"

    # Duplicate kontrolü (çok düşük ihtimal ama güvenlik için)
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

    # 1) Email ve şifre zorunlu
    if not email or not password:
        return jsonify({"error": "Email ve şifre zorunludur."}), 400

    # 2) Kullanıcı var mı?
    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "E-posta veya şifre hatalı."}), 401

    # 3) Şifre kontrolü
    if not bcrypt.checkpw(
        password.encode("utf-8"),
        auth_user.password_hash.encode("utf-8")
    ):
        return jsonify({"error": "E-posta veya şifre hatalı."}), 401

    # 4) User ve anonim profil bilgilerini al
    user = auth_user.user
    if not user:
        return jsonify({"error": "Kullanıcı profili bulunamadı."}), 500

    if user.is_banned:
        return jsonify({"error": "Hesabınız askıya alındı. PDR birimiyle iletişime geçin."}), 403

    anon = user.anonymous_profile

    # 5) JWT token oluştur (identity = users.id)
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