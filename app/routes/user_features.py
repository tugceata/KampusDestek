"""
KampusDestek - Avatar ve Rozet Yonetimi
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User

user_features_bp = Blueprint('user_features', __name__)

# ─────────────────────────────────────────
# AVATAR LISTESI (Netflix Tarzi)
# ─────────────────────────────────────────
AVATARS = [
    # 🚀 BILIM KURGU & UZAY
    {"id": "darth-vader",    "name": "Darth Vader",     "category": "Bilim Kurgu"},
    {"id": "yoda",           "name": "Master Yoda",     "category": "Bilim Kurgu"},
    {"id": "mandalorian",    "name": "The Mandalorian", "category": "Bilim Kurgu"},
    {"id": "paul-atreides",  "name": "Paul Atreides",   "category": "Bilim Kurgu"},
    {"id": "chani",          "name": "Chani",           "category": "Bilim Kurgu"},
    {"id": "neo",            "name": "Neo",             "category": "Bilim Kurgu"},
    {"id": "trinity",        "name": "Trinity",         "category": "Bilim Kurgu"},
    {"id": "ellen-ripley",   "name": "Ellen Ripley",    "category": "Bilim Kurgu"},
    {"id": "spock",          "name": "Mr. Spock",       "category": "Bilim Kurgu"},

    # ⚔️ FANTASTIK EVREN
    {"id": "legolas",        "name": "Legolas",         "category": "Fantastik"},
    {"id": "gandalf",        "name": "Gandalf",         "category": "Fantastik"},
    {"id": "aragorn",        "name": "Aragorn",         "category": "Fantastik"},
    {"id": "arya-stark",     "name": "Arya Stark",      "category": "Fantastik"},
    {"id": "jon-snow",       "name": "Jon Snow",        "category": "Fantastik"},
    {"id": "daenerys",       "name": "Daenerys",        "category": "Fantastik"},
    {"id": "harry-potter",   "name": "Harry Potter",    "category": "Fantastik"},
    {"id": "hermione",       "name": "Hermione Granger","category": "Fantastik"},
    {"id": "geralt",         "name": "Geralt of Rivia", "category": "Fantastik"},

    # 🦸 SUPER KAHRAMANLAR
    {"id": "batman",         "name": "Batman",          "category": "Kahramanlar"},
    {"id": "spider-man",     "name": "Spider-Man",      "category": "Kahramanlar"},
    {"id": "iron-man",       "name": "Iron Man",        "category": "Kahramanlar"},
    {"id": "wonder-woman",   "name": "Wonder Woman",    "category": "Kahramanlar"},
    {"id": "wolverine",      "name": "Wolverine",       "category": "Kahramanlar"},
    {"id": "deadpool",       "name": "Deadpool",        "category": "Kahramanlar"},

    # 🎌 ANIME & ANIMASYON
    {"id": "naruto",         "name": "Naruto Uzumaki",  "category": "Anime & Animasyon"},
    {"id": "levi",           "name": "Levi Ackerman",   "category": "Anime & Animasyon"},
    {"id": "mikasa",         "name": "Mikasa Ackerman", "category": "Anime & Animasyon"},
    {"id": "zuko",           "name": "Prince Zuko",     "category": "Anime & Animasyon"},
    {"id": "rick-sanchez",   "name": "Rick Sanchez",    "category": "Anime & Animasyon"},
    {"id": "miles-morales",  "name": "Miles Morales",   "category": "Anime & Animasyon"},

    # 🎮 OYUN DUNYASI
    {"id": "kratos",         "name": "Kratos",          "category": "Oyun Dunyasi"},
    {"id": "lara-croft",     "name": "Lara Croft",      "category": "Oyun Dunyasi"},
    {"id": "arthur-morgan",  "name": "Arthur Morgan",   "category": "Oyun Dunyasi"},
    {"id": "ellie",          "name": "Ellie",           "category": "Oyun Dunyasi"},
    {"id": "master-chief",   "name": "Master Chief",    "category": "Oyun Dunyasi"},
    {"id": "mario",          "name": "Super Mario",     "category": "Oyun Dunyasi"},

    # 🔍 GIZEM & AKSIYON
    {"id": "sherlock",       "name": "Sherlock Holmes", "category": "Gizem & Aksiyon"},
    {"id": "john-wick",      "name": "John Wick",       "category": "Gizem & Aksiyon"},
    {"id": "james-bond",     "name": "James Bond",      "category": "Gizem & Aksiyon"},
    {"id": "default-student","name": "Klasik Ogrenci",  "category": "Klasikler"},
]

VALID_AVATAR_IDS = {a["id"] for a in AVATARS}


# ─────────────────────────────────────────
# GET /api/user/avatars/list
# Tum avatarlari kategori ile birlikte dondurur
# ─────────────────────────────────────────
@user_features_bp.route('/avatars/list', methods=['GET'])
def list_avatars():
    return jsonify({"avatars": AVATARS}), 200


# ─────────────────────────────────────────
# PUT /api/user/avatars/select
# Kullanicinin avatarini gunceller
# ─────────────────────────────────────────
@user_features_bp.route('/avatars/select', methods=['PUT'])
@jwt_required()
def select_avatar():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    selected_id = data.get("avatar_id")

    if selected_id not in VALID_AVATAR_IDS:
        return jsonify({"error": "Gecersiz karakter secimi."}), 400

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
# Test sonucunda kazanilan rozeti profile ekler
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

    current_badges = [b for b in (user.earned_badges or "").split(",") if b]

    if new_badge in current_badges:
        return jsonify({
            "message": "Bu rozete zaten sahipsin!",
            "badges": current_badges
        }), 200

    current_badges.append(new_badge)
    user.earned_badges = ",".join(current_badges)
    db.session.commit()

    return jsonify({
        "message": "Rozet basariyla profiline eklendi!",
        "badges": current_badges
    }), 200


# ─────────────────────────────────────────
# DELETE /api/user/profile/remove-badge
# Kullanici rozeti profilden kaldirabilir (opsiyonel)
# ─────────────────────────────────────────
@user_features_bp.route('/profile/remove-badge', methods=['DELETE'])
@jwt_required()
def remove_badge():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    badge_to_remove = (data.get("badge_id") or "").strip()

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    current_badges = [b for b in (user.earned_badges or "").split(",") if b]
    if badge_to_remove not in current_badges:
        return jsonify({"error": "Bu rozet zaten profilinde yok."}), 404

    current_badges.remove(badge_to_remove)
    user.earned_badges = ",".join(current_badges)
    db.session.commit()

    return jsonify({
        "message": "Rozet kaldirildi.",
        "badges": current_badges
    }), 200