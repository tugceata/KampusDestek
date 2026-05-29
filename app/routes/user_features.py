"""
KampusDestek - Avatar ve Rozet Yonetimi
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User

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