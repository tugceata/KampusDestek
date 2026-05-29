"""
KampusDestek - Avatar ve Rozet Yonetimi
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User

import bcrypt

user_features_bp = Blueprint('user_features', __name__)

# Avatar listesi (kisaltildi, mevcut halini koru)
AVATARS = [
    # ... mevcut tum avatar listesi olduğu gibi
]


@user_features_bp.route('/avatars/list', methods=['GET'])
def list_avatars():
    return jsonify({"avatars": AVATARS}), 200


@user_features_bp.route('/avatars/select', methods=['PUT'])
@jwt_required()
def select_avatar():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    selected_id = (data.get("avatar_id") or "").strip()

    if not selected_id or len(selected_id) > 60:
        return jsonify({"error": "Gecersiz avatar secimi."}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    user.avatar_id = selected_id
    db.session.commit()

    return jsonify({
        "message": "Avatar basariyla guncellendi!",
        "avatar_id": selected_id
    }), 200


# ─────────────────────────────────────────
# POST /api/user/profile/add-badge
# Rozet kazanildiginda hem earned hem visible'a eklenir
# ─────────────────────────────────────────
@user_features_bp.route('/profile/add-badge', methods=['POST'])
@jwt_required()
def add_badge():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    new_badge = (data.get("badge_id") or "").strip()

    if not new_badge:
        return jsonify({"error": "Eklenecek rozet ID'si bulunamadi."}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    earned = [b for b in (user.earned_badges or "").split(",") if b]
    visible = [b for b in (user.visible_badges or "").split(",") if b]

    if new_badge in earned:
        return jsonify({
            "message": "Bu rozete zaten sahipsin!",
            "earned_badges": earned,
            "visible_badges": visible
        }), 200

    earned.append(new_badge)
    visible.append(new_badge)  # Yeni rozet default gorunur

    user.earned_badges = ",".join(earned)
    user.visible_badges = ",".join(visible)
    db.session.commit()

    return jsonify({
        "message": "Rozet basariyla profiline eklendi!",
        "earned_badges": earned,
        "visible_badges": visible
    }), 200


# ─────────────────────────────────────────
# PUT /api/user/profile/badge-visibility
# Rozet gorunurlugunu degistir (rozeti silmez)
# ─────────────────────────────────────────
@user_features_bp.route('/profile/badge-visibility', methods=['PUT'])
@jwt_required()
def update_badge_visibility():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    badge_id = (data.get("badge_id") or "").strip()
    visible = bool(data.get("visible", False))

    if not badge_id:
        return jsonify({"error": "Rozet ID zorunludur."}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    earned = [b for b in (user.earned_badges or "").split(",") if b]
    if badge_id not in earned:
        return jsonify({"error": "Bu rozete sahip degilsin."}), 400

    visible_list = [b for b in (user.visible_badges or "").split(",") if b]

    if visible and badge_id not in visible_list:
        visible_list.append(badge_id)
    elif not visible and badge_id in visible_list:
        visible_list.remove(badge_id)

    user.visible_badges = ",".join(visible_list)
    db.session.commit()

    return jsonify({
        "message": "Rozet gorunurlugu guncellendi.",
        "visible_badges": visible_list,
        "badge_id": badge_id,
        "visible": visible
    }), 200

# ─────────────────────────────────────────
# PUT /api/user/profile/badge-visibility/bulk
# Tum visible_badges listesini bir seferde gunceller (envanter modali icin)
# ─────────────────────────────────────────
@user_features_bp.route('/profile/badge-visibility/bulk', methods=['PUT'])
@jwt_required()
def update_badge_visibility_bulk():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    new_visible_list = data.get("visible_badges", [])

    if not isinstance(new_visible_list, list):
        return jsonify({"error": "visible_badges bir liste olmalidir."}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    earned = [b for b in (user.earned_badges or "").split(",") if b]

    # Sadece kazanilmis rozetleri kabul et + duplicate temizligi
    valid_visible = []
    seen = set()
    for badge in new_visible_list:
        badge = (badge or "").strip()
        if badge and badge in earned and badge not in seen:
            valid_visible.append(badge)
            seen.add(badge)

    user.visible_badges = ",".join(valid_visible)
    db.session.commit()

    return jsonify({
        "message": "Rozet vitrini guncellendi.",
        "visible_badges": valid_visible,
        "earned_badges": earned
    }), 200

# ─────────────────────────────────────────
# PUT /api/user/profile/update-grade
# Sinif guncelle
# ─────────────────────────────────────────
@user_features_bp.route('/profile/update-grade', methods=['PUT'])
@jwt_required()
def update_grade():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    new_grade = data.get("grade")

    try:
        grade_val = int(new_grade)
        if grade_val not in [1, 2, 3, 4]:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "Sinif 1-4 arasinda olmalidir."}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    user.grade = grade_val
    db.session.commit()

    return jsonify({
        "message": "Sinif bilgisi guncellendi.",
        "grade": grade_val
    }), 200


# ─────────────────────────────────────────
# PUT /api/user/profile/change-password
# Mevcut sifre kontrolu ile sifre degistir
# ─────────────────────────────────────────
@user_features_bp.route('/profile/change-password', methods=['PUT'])
@jwt_required()
def change_password():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not current_password or not new_password:
        return jsonify({"error": "Mevcut ve yeni sifre zorunludur."}), 400

    if len(new_password) < 8:
        return jsonify({"error": "Yeni sifre en az 8 karakter olmalidir."}), 400

    if current_password == new_password:
        return jsonify({"error": "Yeni sifre mevcut sifrenizden farkli olmalidir."}), 400

    user = User.query.get(user_id)
    if not user or not user.auth:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    if not bcrypt.checkpw(current_password.encode("utf-8"), user.auth.password_hash.encode("utf-8")):
        return jsonify({"error": "Mevcut sifreniz yanlis."}), 401

    user.auth.password_hash = bcrypt.hashpw(
        new_password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")
    db.session.commit()

    return jsonify({"message": "Sifreniz basariyla guncellendi."}), 200

# ─────────────────────────────────────────
# DELETE /api/user/profile/delete-account
# Sifreyi dogrulayip hesabi kalici siler
# ─────────────────────────────────────────
@user_features_bp.route('/profile/delete-account', methods=['DELETE'])
@jwt_required()
def delete_account():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    password = data.get("password") or ""

    if not password:
        return jsonify({"error": "Sifre zorunludur."}), 400

    user = User.query.get(user_id)
    if not user or not user.auth:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    if not bcrypt.checkpw(password.encode("utf-8"), user.auth.password_hash.encode("utf-8")):
        return jsonify({"error": "Sifreniz yanlis."}), 401

    # AuthUser silinince cascade ile her sey gider
    db.session.delete(user.auth)
    db.session.commit()

    return jsonify({"message": "Hesabiniz kalici olarak silindi."}), 200