from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, MoodEntry, User
from datetime import date, timedelta

mood_bp = Blueprint("mood_bp", __name__)

# ─────────────────────────────────────────
# STREAK ROZET YAPILANDIRMASI
# ─────────────────────────────────────────
STREAK_BADGES = {
    3:  "seri-3",
    7:  "seri-7",
    14: "seri-14",
    30: "seri-30",
}


def _get_user():
    """JWT token'dan User nesnesini döndür."""
    user_id = int(get_jwt_identity())
    return User.query.get(user_id)


def _check_and_award_streak_badge(user: User):
    """
    Kullanıcının mevcut streak'ini hesaplar, milestone'a denk geldiyse
    rozeti earned ve visible listesine ekler.
    db.session.commit() çağıran fonksiyonda yapılmalı.
    Geri dönüş: kazanılan rozet ID'si (str) veya None.
    """
    mood_dates = (
        db.session.query(MoodEntry.entry_date)
        .filter_by(user_id=user.id)
        .order_by(MoodEntry.entry_date.desc())
        .all()
    )

    if not mood_dates:
        return None

    unique_dates = sorted({d[0] for d in mood_dates}, reverse=True)
    today = date.today()

    if unique_dates[0] != today:
        return None  # Bugün kayıt yok, streak sayılmaz

    streak = 1
    for i in range(1, len(unique_dates)):
        if unique_dates[i] == unique_dates[i - 1] - timedelta(days=1):
            streak += 1
        else:
            break

    badge_id = STREAK_BADGES.get(streak)
    if not badge_id:
        return None

    earned = [b for b in (user.earned_badges or "").split(",") if b]
    if badge_id in earned:
        return None  # Zaten kazanmış

    visible = [b for b in (user.visible_badges or "").split(",") if b]
    earned.append(badge_id)
    visible.append(badge_id)

    user.earned_badges = ",".join(earned)
    user.visible_badges = ",".join(visible)

    return badge_id


# ─────────────────────────────────────────
# POST /api/mood
# Günlük mood kaydet. Aynı gün varsa güncelle.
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

    if mood_value is None:
        return jsonify({"error": "mood_value zorunludur."}), 400

    if not isinstance(mood_value, int) or not (1 <= mood_value <= 5):
        return jsonify({"error": "mood_value 1 ile 5 arasında olmalıdır."}), 400

    if note and len(note) > 500:
        return jsonify({"error": "Not en fazla 500 karakter olabilir."}), 400

    today = date.today()
    existing = MoodEntry.query.filter_by(user_id=user.id, entry_date=today).first()

    if existing:
        existing.mood_value = mood_value
        existing.note = note
        # Bugünkü kayıt güncelleniyor — streak'i kontrol et (ilk kez bugün kaydettiyse milestone olabilir)
        new_badge = _check_and_award_streak_badge(user)
        db.session.commit()
        return jsonify({
            "message": "Mood güncellendi.",
            "entry": {
                "id": existing.id,
                "mood_value": existing.mood_value,
                "note": existing.note,
                "entry_date": str(existing.entry_date),
            },
            "new_badge": new_badge,  # None veya "seri-7"
        }), 200

    # Yeni kayıt
    entry = MoodEntry(
        user_id=user.id,
        mood_value=mood_value,
        note=note,
        entry_date=today,
    )
    db.session.add(entry)
    db.session.flush()  # ID'yi al ve streak hesabında dahil olsun

    new_badge = _check_and_award_streak_badge(user)
    db.session.commit()

    return jsonify({
        "message": "Mood kaydedildi.",
        "entry": {
            "id": entry.id,
            "mood_value": entry.mood_value,
            "note": entry.note,
            "entry_date": str(entry.entry_date),
        },
        "new_badge": new_badge,  # None veya "seri-3"
    }), 201


# ─────────────────────────────────────────
# GET /api/mood/weekly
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

    if len(entries) == 0:
        return jsonify({
            "warning": True,
            "type": "missing_entry",
            "message": "Son 7 gündür hiç ruh hali girmedin. Nasıl hissettiğini bizimle paylaşmak ister misin?",
            "pdr_phone": None,
            "emergency_url": None
        }), 200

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
# ─────────────────────────────────────────
@mood_bp.route("/test", methods=["GET"])
def test():
    return jsonify({"message": "Mood route çalışıyor!"}), 200