from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, MoodEntry, User
from datetime import date, timedelta

mood_bp = Blueprint("mood_bp", __name__)


# ─────────────────────────────────────────
# Yardımcı: JWT token'dan User nesnesini döndür
# auth.py'da identity = users.id koyuyoruz
# ─────────────────────────────────────────
def _get_user():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    return user


# ─────────────────────────────────────────
# POST /api/mood
# Günlük mood kaydet. Aynı gün varsa güncelle.
# Body: { "mood_value": 1-5, "note": "..." }
# ─────────────────────────────────────────
@mood_bp.route("", methods=["POST"])
@jwt_required()
def create_mood():
    user = _get_user()
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    data = request.get_json(silent=True) or {}
    mood_value = data.get("mood_value")
    note = data.get("note", "")

    # Doğrulama
    if mood_value is None:
        return jsonify({"error": "mood_value zorunludur."}), 400

    if not isinstance(mood_value, int) or not (1 <= mood_value <= 5):
        return jsonify({"error": "mood_value 1 ile 5 arasında olmalıdır."}), 400

    if note and len(note) > 500:
        return jsonify({"error": "Not en fazla 500 karakter olabilir."}), 400

    today = date.today()

    # Bugün zaten kayıt var mı? Varsa güncelle
    existing = MoodEntry.query.filter_by(user_id=user.id, entry_date=today).first()

    if existing:
        existing.mood_value = mood_value
        existing.note = note
        db.session.commit()
        return jsonify({
            "message": "Mood güncellendi.",
            "entry": {
                "id": existing.id,
                "mood_value": existing.mood_value,
                "note": existing.note,
                "entry_date": str(existing.entry_date),
            }
        }), 200
    else:
        entry = MoodEntry(
            user_id=user.id,
            mood_value=mood_value,
            note=note,
            entry_date=today,
        )
        db.session.add(entry)
        db.session.commit()
        return jsonify({
            "message": "Mood kaydedildi.",
            "entry": {
                "id": entry.id,
                "mood_value": entry.mood_value,
                "note": entry.note,
                "entry_date": str(entry.entry_date),
            }
        }), 201


# ─────────────────────────────────────────
# GET /api/mood/weekly
# Son 7 günün mood verilerini döndürür (grafik için)
# ─────────────────────────────────────────
@mood_bp.route("/weekly", methods=["GET"])
@jwt_required()
def weekly_mood():
    user = _get_user()
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    seven_days_ago = date.today() - timedelta(days=6)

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


# ─────────────────────────────────────────
# GET /api/mood/alert
# 7+ gün ardışık olumsuz mood var mı kontrol eder
# warning: true ise PDR bilgisi ve acil destek linki döner
# ─────────────────────────────────────────
@mood_bp.route("/alert", methods=["GET"])
@jwt_required()
def mood_alert():
    user = _get_user()
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    seven_days_ago = date.today() - timedelta(days=6)

    entries = (
        MoodEntry.query
        .filter(
            MoodEntry.user_id == user.id,
            MoodEntry.entry_date >= seven_days_ago,
        )
        .order_by(MoodEntry.entry_date.asc())
        .all()
    )

    # 1. Senaryo: Son 7 gün hiç kayıt girilmemişse
    if len(entries) == 0:
        return jsonify({
            "warning": True,
            "type": "missing_entry",
            "message": "Son 7 gündür hiç ruh hali girmedin. Nasıl hissettiğini bizimle paylaşmak ister misin?",
            "pdr_phone": None,
            "emergency_url": None
        }), 200

    # 2. Senaryo: 7 kayıt var mı ve hepsi <= 2 mi? (Kriz durumu)
    should_alert = len(entries) >= 7 and all(e.mood_value <= 2 for e in entries)

    if should_alert:
        return jsonify({
            "warning": True,
            "type": "pdr_alert",
            "message": "Son 7 gündür ruh halin düşük görünüyor. PDR biriminden destek almayı düşünebilirsin.",
            "pdr_phone": "0212 867 25 00",
            "emergency_url": "/dashboard/acil-destek"
        }), 200

    return jsonify({"warning": False, "type": "normal"}), 200


# ─────────────────────────────────────────
# GET /api/mood/test
# API canlılık kontrolü
# ─────────────────────────────────────────
@mood_bp.route("/test", methods=["GET"])
def test():
    return jsonify({"message": "Mood route çalışıyor!"}), 200