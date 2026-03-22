from flask import Blueprint, request, jsonify
from app.models import db, AuthUser, User, UserRole, AnonymousProfile
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt
import bcrypt
import random

auth_bp = Blueprint('auth_bp', __name__)



# POST /api/auth/register

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    department = (data.get("department") or "").strip()
    year = data.get("year")

    # 1) Alan kontrolü
    if not email or not password:
        return jsonify({"error": "Email ve şifre zorunludur."}), 400

    # 2) Uzantı ve Rol kontrolü
    if email.endswith("@istanbularel.edu.tr"):
        role_enum = UserRole.ogrenci
    elif email.endswith("@arel.edu.tr"):
        role_enum = UserRole.pdr_uzmani
    else:
        return jsonify({"error": "Sadece @istanbularel.edu.tr veya @arel.edu.tr uzantılı e-posta kabul edilir."}), 400

    # 3) Şifre uzunluğu
    if len(password) < 6:
        return jsonify({"error": "Şifre en az 6 karakter olmalıdır."}), 400

    # 4) Duplicate email kontrolü
    if AuthUser.query.filter_by(email=email).first():
        return jsonify({"error": "Bu e-posta adresi zaten kayıtlı."}), 409

    # 5) Şifre hash'leme (bcrypt)
    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    # 6) AuthUser oluştur
    auth_user = AuthUser(email=email, password_hash=password_hash)
    db.session.add(auth_user)
    db.session.flush()  # auth_user.id'yi almak için commit öncesi flush

    # 7) User profili oluştur
    try:
        grade_val = int(year) if year else None
    except ValueError:
        grade_val = None

    user = User(auth_id=auth_user.id, role=role_enum, department=department, grade=grade_val)
    db.session.add(user)
    db.session.flush() # user.id'yi almak için

    # 8) Anonim profil oluştur - Otomatik isim ata
    while True:
        username = f"User_{random.randint(1000, 9999)}"
        if not AnonymousProfile.query.filter_by(anonymous_name=username).first():
            break
            
    anon_profile = AnonymousProfile(user_id=user.id, anonymous_name=username)
    db.session.add(anon_profile)

    db.session.commit()

    return jsonify({
        "message": "Kayıt başarılı.",
        "user_id": user.id,
        "anonymous_name": username
    }), 201



# POST /api/auth/login

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    # 1) Alan kontrolü
    if not email or not password:
        return jsonify({"error": "Email ve şifre zorunludur."}), 400

    # 2) Kullanıcı var mı?
    auth_user = AuthUser.query.filter_by(email=email).first()
    if not auth_user:
        return jsonify({"error": "E-posta veya şifre hatalı."}), 401

    # 3) Şifre karşılaştırma
    password_matches = bcrypt.checkpw(
        password.encode("utf-8"),
        auth_user.password_hash.encode("utf-8")
    )
    if not password_matches:
        return jsonify({"error": "E-posta veya şifre hatalı."}), 401

    # 4) JWT token üret (identity: auth_user.id) ve role bilgisini göm
    role_str = auth_user.user.role.value if auth_user.user else "ogrenci"
    token = create_access_token(identity=str(auth_user.id), additional_claims={"role": role_str})

    return jsonify({
        "message": "Giriş başarılı.",
        "token": token,
        "role": role_str,
        "user_id": auth_user.user.id if auth_user.user else None
    }), 200


# GET /api/auth/test  (canlılık kontrolü)

@auth_bp.route("/test", methods=["GET"])
def test():
    return jsonify({"message": "Auth route çalışıyor!"}), 200

# GET /api/auth/me

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_me():
    auth_id = get_jwt_identity()
    user = User.query.filter_by(auth_id=auth_id).first()
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404
        
    return jsonify({
        "anonymous_name": user.anonymous_profile.anonymous_name if user.anonymous_profile else None,
        "department": user.department,
        "grade": user.grade
    }), 200