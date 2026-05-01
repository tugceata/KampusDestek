"""
KampusDestek - PDR İstatistikleri
=================================
PDR uzmanlarının öğrencilerin genel durumunu analiz etmesi için
anonim veriler sunan endpoint'ler. Bireysel veri gösterilmez.
"""

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, UserRole, MoodEntry, ForumPost, CrisisAlert
from datetime import datetime, timedelta, timezone
from sqlalchemy import func

pdr_bp = Blueprint('pdr', __name__)


def _pdr_required(current_user_id: int):
    """Kullanıcının PDR uzmanı veya admin olup olmadığını kontrol eder."""
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 403
    if user.role not in (UserRole.pdr_uzmani, UserRole.admin):
        return jsonify({"error": "Bu işlem yalnızca PDR uzmanlarına özeldir."}), 403
    return None


@pdr_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_pdr_stats():
    """
    PDR uzmanları için platformdaki genel eğilimleri ve istatistikleri getirir.
    Dönen veriler tamamen anonimdir ve toplam sayıları yansıtır.
    """
    current_user_id = int(get_jwt_identity())
    
    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    now = datetime.now(timezone.utc)
    seven_days_ago = now - timedelta(days=7)
    seven_days_ago_date = seven_days_ago.date()

    # 1. Toplam kayıtlı öğrenci sayısı
    total_students = User.query.filter_by(role=UserRole.ogrenci).count()

    # 2. Son 7 gün aktif kullanıcı sayısı (Mood giren veya post atan öğrencileri sayalım)
    # Basitlik ve hız için son 7 günde mood giren eşsiz öğrenci sayısını alıyoruz
    active_users = db.session.query(func.count(func.distinct(MoodEntry.user_id)))\
        .filter(MoodEntry.entry_date >= seven_days_ago_date).scalar() or 0

    return jsonify({
        "total_students": total_students,
        "active_users_last_7_days": active_users
    }), 200
