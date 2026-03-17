from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, MoodEntry, AuthUser, User
from datetime import date

mood_bp = Blueprint("mood_bp", __name__)


# ─────────────────────────────────────────
# GET /api/mood/ping  (canlılık kontrolü)
# ─────────────────────────────────────────
@mood_bp.route("/ping", methods=["GET"])
def ping():
    return jsonify({"pong": True}), 200


# ─────────────────────────────────────────
# POST /api/mood/entry  — Günlük ruh hali kaydet
# Header: Authorization: Bearer <token>
# Body: { "score": 1-5, "note": "..." }
# ─────────────────────────────────────────
@mood_bp.route("/entry", methods=["POST"])
@jwt_required()
def create_entry():
    auth_user_id = int(get_jwt_identity())
    auth_user = AuthUser.query.get(auth_user_id)
    if not auth_user or not auth_user.user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    user_id = auth_user.user.id
    data = request.get_json()

    score = data.get("score")
    note  = data.get("note", "")

    # Doğrulama
    if score is None:
        return jsonify({"error": "score zorunludur."}), 400
    if not isinstance(score, int) or not (1 <= score <= 5):
        return jsonify({"error": "score 1 ile 5 arasında olmalıdır."}), 400

    today = date.today()

    # Bugün zaten kayıt var mı?
    existing = MoodEntry.query.filter_by(user_id=user_id, entry_date=today).first()
    if existing:
        return jsonify({"error": "Bugün için zaten bir kayıt var."}), 409

    entry = MoodEntry(
        user_id=user_id,
        mood_value=score,
        note=note,
        entry_date=today
    )
    db.session.add(entry)
    db.session.commit()

    return jsonify({
        "message": "Ruh hali kaydedildi.",
        "entry": {
            "id": entry.id,
            "score": entry.mood_value,
            "note": entry.note,
            "date": str(entry.entry_date),
            "created_at": entry.created_at.isoformat()
        }
    }), 201


# ─────────────────────────────────────────
# GET /api/mood/entries  — Tüm kayıtları listele
# Header: Authorization: Bearer <token>
# ─────────────────────────────────────────
@mood_bp.route("/entries", methods=["GET"])
@jwt_required()
def list_entries():
    auth_user_id = int(get_jwt_identity())
    auth_user = AuthUser.query.get(auth_user_id)
    if not auth_user or not auth_user.user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    user_id = auth_user.user.id
    entries = (
        MoodEntry.query
        .filter_by(user_id=user_id)
        .order_by(MoodEntry.entry_date.desc())
        .all()
    )

    return jsonify({
        "entries": [
            {
                "id": e.id,
                "score": e.mood_value,
                "note": e.note,
                "date": str(e.entry_date),
                "created_at": e.created_at.isoformat()
            }
            for e in entries
        ]
    }), 200