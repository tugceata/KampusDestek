"""
KampusDestek - Motivasyon Mesajları Route'ları
===============================================
Öğrencilere günlük motivasyon mesajı gösterir.
PDR uzmanı mesajları ekler, düzenler ve silebilir.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, MotivationMessage, User, UserRole
from datetime import datetime, timezone

motivation_bp = Blueprint('motivation', __name__)



def _pdr_required(current_user_id: int):
    """Kullanıcının PDR uzmanı veya admin olup olmadığını kontrol eder."""
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 403
    if user.role not in (UserRole.pdr_uzmani, UserRole.admin):
        return jsonify({"error": "Bu işlem yalnızca PDR uzmanları tarafından gerçekleştirilebilir."}), 403
    return None


def _serialize_message(msg: MotivationMessage) -> dict:
    """Veritabanındaki ağır ve karmaşık veriyi (mesaj, id, tarih), internet üzerinden kolayca gönderilebilecek ve telefon ekranında görünecek kadar sade ve temiz bir listeye dönüştürür."""
    return {
        "id": msg.id,
        "message": msg.message,
        "sort_order": msg.sort_order,
        "created_at": msg.created_at.isoformat() if msg.created_at else None,
    }



@motivation_bp.route('/today', methods=['GET'])
@jwt_required()
def get_today_motivation():
    """
    Bugünkü motivasyon mesajını döndürür. Tüm öğrenciler aynı günde aynı mesajı görür.
    Mesajlar havuzdaki toplam sayıya göre döngüsel sırayla gösterilir yani mesaj sayısı 30'dan az veya fazla olsa da doğru çalışır.
    """
    today = datetime.now(timezone.utc)

    # Kaç mesaj var?
    total = MotivationMessage.query.count()
    if total == 0:
        return jsonify({"error": "Henüz motivasyon mesajı eklenmemiş."}), 404

    # Yılın kaçıncı günü? Mesaj sayısına göre döngüsel index hesapla (0 tabanlı)
    day_of_year = today.timetuple().tm_yday
    index = day_of_year % total  # 0 ile (total-1) arası

    # sort_order'a göre sıralı listeden index'teki mesajı al
    message = (
        MotivationMessage.query
        .order_by(MotivationMessage.sort_order.asc())
        .offset(index)
        .limit(1)
        .first()
    )

    if not message:
        return jsonify({"error": "Motivasyon mesajı bulunamadı."}), 404

    return jsonify({
        "sort_order": message.sort_order,
        "message": message.message,
        "date": today.strftime("%Y-%m-%d"),
    }), 200


# pdr yönetim endpointleri

@motivation_bp.route('/', methods=['GET'])
@jwt_required()
def list_motivation_messages():
# Tüm motivasyon mesajlarını sıra numarasına göre listeler. Yalnızca PDR uzmanı veya admin erişebilir.
    current_user_id = int(get_jwt_identity())

    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    messages = MotivationMessage.query.order_by(MotivationMessage.sort_order.asc()).all()

    return jsonify({
        "total": len(messages),
        "messages": [_serialize_message(m) for m in messages],
    }), 200


@motivation_bp.route('/', methods=['POST'])
@jwt_required()
def create_motivation_message():
    """
    Yeni bir motivasyon mesajı ekler.
    Yalnızca PDR uzmanı veya admin erişebilir.

    İstek gövdesi (JSON):
      - message: Mesaj metni (zorunlu ve max 300 karakter)
      - sort_order: Sıra numarası (zorunlu)
    """
    current_user_id = int(get_jwt_identity())

    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    data = request.get_json() or {}

    # --- message ---
    message_text = data.get('message', '').strip()
    if not message_text:
        return jsonify({"error": "Mesaj içeriği zorunludur."}), 400
    if len(message_text) > 300:
        return jsonify({"error": f"Mesaj en fazla 300 karakter olabilir. Şu an {len(message_text)} karakter."}), 400

    # --- sort_order ---
    sort_order = data.get('sort_order')
    if sort_order is None:
        return jsonify({"error": "Sıra numarası (sort_order) zorunludur."}), 400
    if not isinstance(sort_order, int) or sort_order < 1:
        return jsonify({"error": "Sıra numarası 1 veya daha büyük bir tam sayı olmalıdır."}), 400

    # Aynı sıra numarası kullanımda mı kontrol et
    if MotivationMessage.query.filter_by(sort_order=sort_order).first():
        return jsonify({"error": f"{sort_order} numaralı sıra zaten kullanımda. Farklı bir numara seçin."}), 409

    new_message = MotivationMessage(message=message_text, sort_order=sort_order)
    db.session.add(new_message)
    db.session.commit()

    return jsonify({
        "message": "Motivasyon mesajı başarıyla eklendi.",
        "data": _serialize_message(new_message),
    }), 201


@motivation_bp.route('/<int:message_id>', methods=['PUT'])
@jwt_required()
def update_motivation_message(message_id):
    """
    Mevcut bir motivasyon mesajını günceller.
    Yalnızca PDR uzmanı veya admin erişebilir.

    Kısmi güncelleme desteklenir: sadece değiştirmek istediğiniz alanı gönderin.
      - message: Yeni mesaj metni (max 300 karakter)
      - sort_order: Yeni sıra numarası (benzersiz, >= 1)
    """
    current_user_id = int(get_jwt_identity())

    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    msg = MotivationMessage.query.get(message_id)
    if not msg:
        return jsonify({"error": "Motivasyon mesajı bulunamadı."}), 404

    data = request.get_json() or {}

    # --- message ---
    if 'message' in data:
        message_text = data['message'].strip()
        if not message_text:
            return jsonify({"error": "Mesaj içeriği boş olamaz."}), 400
        if len(message_text) > 300:
            return jsonify({"error": f"Mesaj en fazla 300 karakter olabilir. Şu an {len(message_text)} karakter."}), 400
        msg.message = message_text

    # --- sort_order ---
    if 'sort_order' in data:
        new_order = data['sort_order']
        if not isinstance(new_order, int) or new_order < 1:
            return jsonify({"error": "Sıra numarası 1 veya daha büyük bir tam sayı olmalıdır."}), 400

        # Aynı numarayı başka bir mesaj kullanıyor mu? (kendi ID'si hariç)
        conflict = MotivationMessage.query.filter(
            MotivationMessage.sort_order == new_order,
            MotivationMessage.id != message_id
        ).first()
        if conflict:
            return jsonify({"error": f"{new_order} numaralı sıra başka bir mesaj tarafından kullanılıyor."}), 409

        msg.sort_order = new_order

    db.session.commit()

    return jsonify({
        "message": "Motivasyon mesajı başarıyla güncellendi.",
        "data": _serialize_message(msg),
    }), 200


@motivation_bp.route('/<int:message_id>', methods=['DELETE'])
@jwt_required()
def delete_motivation_message(message_id):
    """
    Bir motivasyon mesajını kalıcı olarak siler.
    Yalnızca PDR uzmanı veya admin erişebilir.
    """
    current_user_id = int(get_jwt_identity())

    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    msg = MotivationMessage.query.get(message_id)
    if not msg:
        return jsonify({"error": "Motivasyon mesajı bulunamadı."}), 404

    deleted_info = _serialize_message(msg)

    db.session.delete(msg)
    db.session.commit()

    return jsonify({
        "message": "Motivasyon mesajı başarıyla silindi.",
        "deleted": deleted_info,
    }), 200
