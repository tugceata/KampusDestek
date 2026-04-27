"""
Motivasyon Endpoint'leri
-------------------------
Öğrenciler her gün farklı bir motivasyon mesajı görür.
30 mesajlık bir havuz vardır, mesajlar sırayla döner.
"""

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from app.models import MotivationMessage
from datetime import datetime, timezone

motivation_bp = Blueprint('motivation', __name__)


@motivation_bp.route('/today', methods=['GET'])
@jwt_required()
def get_today_motivation():
    """
    Bugünkü motivasyon mesajını getirir.

    Nasıl çalışır?
    - Bugünün yılın kaçıncı günü olduğuna bakılır (örneğin 15 Şubat → 46. gün).
    - Bu sayı 30'a bölünür, kalanına göre sıradaki mesaj seçilir.
    - Yani her gün farklı bir mesaj gelir, arka arkaya aynı mesaj tekrar etmez.
    - 30 günde bir havuz başa döner ve tekrar başlar.
    - Tüm öğrenciler aynı gün aynı mesajı görür.
    """
    today = datetime.now(timezone.utc)

    # Bugünün yılın kaçıncı günü olduğunu al (1 Ocak = 1, 31 Aralık = 365)
    day_of_year = today.timetuple().tm_yday

    # Hangi mesaj sırada? 1'den 30'a kadar döngüsel olarak seç
    sort_order = (day_of_year % 30) + 1

    message = MotivationMessage.query.filter_by(sort_order=sort_order).first()

    if not message:
        return jsonify({"error": "Motivasyon mesajı bulunamadı."}), 404

    return jsonify({
        "sort_order": message.sort_order,
        "message": message.message,
        "date": today.strftime("%Y-%m-%d"),
    }), 200
