from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy.exc import IntegrityError
from app.models import db, MoodEntry, AuthUser, User
from datetime import date, timedelta

mood_bp = Blueprint("mood_bp", __name__)


# GET /api/mood/ping  (canlılık kontrolü)
@mood_bp.route("/ping", methods=["GET"])
def ping():
    return jsonify({"pong": True}), 200


# Yardımcı: token'dan User nesnesini döndür
def _get_user_from_token():
    """JWT kimliğinden AuthUser → User zincirini çözer."""
    auth_user_id = int(get_jwt_identity())
    auth_user = AuthUser.query.get(auth_user_id)
    if not auth_user or not auth_user.user:
        return None, jsonify({"error": "Kullanıcı bulunamadı."}), 404
    return auth_user.user, None, None


# POST /api/mood  — Günlük ruh hali kaydet
# Header: Authorization: Bearer <token>
# Body: { "mood_value": 1-5, "note": "..." }
@mood_bp.route("", methods=["POST"])
@jwt_required()
def create_mood():
    user, err_response, err_status = _get_user_from_token()
    if err_response:
        return err_response, err_status

    data = request.get_json(silent=True) or {}
    mood_value = data.get("mood_value")
    note = data.get("note", "")

    # mood_value doğrulama
    if mood_value is None:
        return jsonify({"error": "mood_value zorunludur."}), 400
    if not isinstance(mood_value, int) or not (1 <= mood_value <= 5):
        return jsonify({"error": "mood_value 1 ile 5 arasında olmalıdır."}), 400

    today = date.today()

    entry = MoodEntry(
        user_id=user.id,
        mood_value=mood_value,
        note=note,
        entry_date=today,
    )
    db.session.add(entry)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Bugün için zaten bir mood kaydı mevcut."}), 409

    return jsonify({
        "message": "Ruh hali kaydedildi.",
        "entry": {
            "id": entry.id,
            "mood_value": entry.mood_value,
            "note": entry.note,
            "entry_date": str(entry.entry_date),
        }
    }), 201


# GET /api/mood/weekly  — Son 7 günün kayıtları
# Header: Authorization: Bearer <token>
@mood_bp.route("/weekly", methods=["GET"])
@jwt_required()
def weekly_mood():
    user, err_response, err_status = _get_user_from_token()
    if err_response:
        return err_response, err_status

    seven_days_ago = date.today() - timedelta(days=6)  # bugün dahil 7 gün

    entries = (
        MoodEntry.query
        .filter(
            MoodEntry.user_id == user.id,
            MoodEntry.entry_date >= seven_days_ago,
        )
        .order_by(MoodEntry.entry_date.asc())
        .all()
    )

    return jsonify({
        "entries": [
            {
                "mood_value": e.mood_value,
                "note": e.note,
                "entry_date": str(e.entry_date),
            }
            for e in entries
        ]
    }), 200


# GET /api/mood/alert  — Kriz uyarı kontrolü
# Header: Authorization: Bearer <token>
# 7 günün tamamı mood_value <= 2 ise warning: true
@mood_bp.route("/alert", methods=["GET"])
@jwt_required()
def mood_alert():
    user, err_response, err_status = _get_user_from_token()
    if err_response:
        return err_response, err_status

    seven_days_ago = date.today() - timedelta(days=6)

    entries = (
        MoodEntry.query
        .filter(
            MoodEntry.user_id == user.id,
            MoodEntry.entry_date >= seven_days_ago,
        )
        .all()
    )

    # 7 kayıt var mı ve hepsi <= 2 mi?
    warning = len(entries) == 7 and all(e.mood_value <= 2 for e in entries)

    return jsonify({"warning": warning}), 200


# POST /api/mood/entry  — (eski uyumluluk)
@mood_bp.route("/entry", methods=["POST"])
@jwt_required()
def create_entry():
    user, err_response, err_status = _get_user_from_token()
    if err_response:
        return err_response, err_status

    data = request.get_json(silent=True) or {}
    score = data.get("score")
    note = data.get("note", "")

    if score is None:
        return jsonify({"error": "score zorunludur."}), 400
    if not isinstance(score, int) or not (1 <= score <= 5):
        return jsonify({"error": "score 1 ile 5 arasında olmalıdır."}), 400

    today = date.today()
    existing = MoodEntry.query.filter_by(user_id=user.id, entry_date=today).first()
    if existing:
        return jsonify({"error": "Bugün için zaten bir kayıt var."}), 409

    entry = MoodEntry(
        user_id=user.id,
        mood_value=score,
        note=note,
        entry_date=today,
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
            "created_at": entry.created_at.isoformat(),
        }
    }), 201


# GET /api/mood/entries  — Tüm kayıtları listele
@mood_bp.route("/entries", methods=["GET"])
@jwt_required()
def list_entries():
    user, err_response, err_status = _get_user_from_token()
    if err_response:
        return err_response, err_status

    entries = (
        MoodEntry.query
        .filter_by(user_id=user.id)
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
                "created_at": e.created_at.isoformat(),
            }
            for e in entries
        ]
    }), 200