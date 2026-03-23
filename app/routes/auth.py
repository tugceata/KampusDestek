from flask import Blueprint, request, jsonify
from app.models import db, AuthUser, User, UserRole, AnonymousProfile
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import bcrypt
import random

auth_bp = Blueprint('auth_bp', __name__)


# ─────────────────────────────────────────
# POST /api/auth/register
# Sadece ogrenci kaydi. PDR ve admin DBeaver'dan elle eklenir.
# ─────────────────────────────────────────
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    email      = (data.get("email") or "").strip().lower()
    password   = data.get("password") or ""
    department = (data.get("department") or "").strip()
    year       = data.get("year")

    # 1) Email ve sifre zorunlu
    if not email or not password:
        return jsonify({"error": "Email ve sifre zorunludur."}), 400

    # 2) Sadece @istanbularel.edu.tr kabul edilir
    if not email.endswith("@istanbularel.edu.tr"):
        return jsonify({"error": "Sadece @istanbularel.edu.tr uzantili e-posta kabul edilir."}), 400

    # 3) Sifre en az 8 karakter
    if len(password) < 8:
        return jsonify({"error": "Sifre en az 8 karakter olmalidir."}), 400

    # 4) Bolum ve sinif zorunlu (ogrenci icin)
    if not department:
        return jsonify({"error": "Bolum zorunludur."}), 400

    try:
        grade_val = int(year)
        if grade_val not in [1, 2, 3, 4]:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "Sinif 1-4 arasinda olmalidir."}), 400

    # 5) Email daha once kayitli mi?
    if AuthUser.query.filter_by(email=email).first():
        return jsonify({"error": "Bu e-posta adresi zaten kayitli."}), 409

    # 6) Sifre hashleme
    password_hash = bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    # 7) AuthUser olustur
    auth_user = AuthUser(email=email, password_hash=password_hash)
    db.session.add(auth_user)
    db.session.flush()

    # 8) User profili olustur (herkes ogrenci)
    user = User(
        auth_id=auth_user.id,
        role=UserRole.ogrenci,
        department=department,
        grade=grade_val
    )
    db.session.add(user)
    db.session.flush()

    # 9) Anonim profil olustur (sistem otomatik atar)
    anonymous_name = f"Kullanici_{random.randint(10000, 99999)}"

    # Duplicate kontrolu (cok dusuk ihtimal ama guvenlik icin)
    while AnonymousProfile.query.filter_by(anonymous_name=anonymous_name).first():
        anonymous_name = f"Kullanici_{random.randint(10000, 99999)}"

    anon_profile = AnonymousProfile(
        user_id=user.id,
        anonymous_name=anonymous_name
    )
    db.session.add(anon_profile)

    db.session.commit()

    return jsonify({
        "message": "Kayit basarili.",
        "user_id": user.id,
        "anonymous_name": anonymous_name
    }), 201


# ─────────────────────────────────────────
# POST /api/auth/login
# Herkes ayni formdan giris yapar.
# Backend role gore frontend yonlendirir.
# ─────────────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    # 1) Email ve sifre zorunlu
    if not email or not password:
        return jsonify({"error": "Email ve sifre zorunludur."}), 400

    # 2) Kullanici var mi?
    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "E-posta veya sifre hatali."}), 401

    # 3) Sifre kontrolu
    if not bcrypt.checkpw(
        password.encode("utf-8"),
        auth_user.password_hash.encode("utf-8")
    ):
        return jsonify({"error": "E-posta veya sifre hatali."}), 401

    # 4) User ve anonim profil bilgilerini al
    user = auth_user.user
    if not user:
        return jsonify({"error": "Kullanici profili bulunamadi."}), 500

    anon = user.anonymous_profile

    # 5) JWT token olustur (identity = users.id)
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
# GET /api/auth/me
# Token ile mevcut kullanici bilgilerini dondurur.
# ─────────────────────────────────────────
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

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
# API canlilik kontrolu
# ─────────────────────────────────────────
@auth_bp.route("/test", methods=["GET"])
def test():
    return jsonify({"message": "Auth route calisiyor!"}), 200