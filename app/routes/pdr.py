"""
PDR İstatistikleri
-PDR uzmanlarının öğrencilerin genel durumunu analiz etmesi için
anonim veriler sunan endpoint'ler. Bireysel veri gösterilmez.
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, UserRole, MoodEntry, ForumPost, CrisisAlert, IdentityRequest, IdentityRequestStatus
from datetime import datetime, timedelta, timezone
from sqlalchemy import func

pdr_bp = Blueprint('pdr', __name__)


def _pdr_required(current_user_id: int):
    #Kullanıcının PDR uzmanı veya admin olup olmadığını kontrol eder.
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
    Bölüm ve sınıf bazlı ortalama mood verilerini de içerir.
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
    active_users = db.session.query(func.count(func.distinct(MoodEntry.user_id)))\
        .filter(MoodEntry.entry_date >= seven_days_ago_date).scalar() or 0

    # 3. Genel mood dağılımı (1-5 arası yüzdelik)
    mood_counts = db.session.query(MoodEntry.mood_value, func.count(MoodEntry.id))\
        .group_by(MoodEntry.mood_value).all()
    
    total_moods = sum(count for _, count in mood_counts)
    mood_distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    
    if total_moods > 0:
        for val, count in mood_counts:
            # Yüzdeyi hesapla ve tek ondalık basamağa yuvarla
            mood_distribution[val] = round((count / total_moods) * 100, 1)

    # 4. En çok kullanılan forum kategorisi
    top_category = db.session.query(ForumPost.category, func.count(ForumPost.id))\
        .group_by(ForumPost.category).order_by(func.count(ForumPost.id).desc()).first()
    
    # Eğer kategori varsa enum değerini al, yoksa bilgi mesajı dön
    top_category_name = top_category[0].value if top_category else "Henüz veri yok"

    # 5. Haftalık post sayısı trendi
    recent_posts = ForumPost.query.filter(ForumPost.created_at >= seven_days_ago).all()
    
    weekly_trend = {}
    for i in range(7):
        day_str = (now - timedelta(days=i)).date().strftime('%Y-%m-%d')
        weekly_trend[day_str] = 0
        
    for post in recent_posts:
        if post.created_at:
            day_str = post.created_at.date().strftime('%Y-%m-%d')
            if day_str in weekly_trend:
                weekly_trend[day_str] += 1

    # 6. Aktif 7 gün olumsuz mood uyarı sayısı
    active_alerts = CrisisAlert.query.filter_by(resolved=False).count()

    # 7. Bölümlere Göre Ortalama Mood
    dept_mood_query = db.session.query(
        User.department,
        func.avg(MoodEntry.mood_value)
    ).join(MoodEntry, User.id == MoodEntry.user_id)\
     .filter(User.department.isnot(None))\
     .group_by(User.department).all()

    department_moods = []
    for dept, avg_mood in dept_mood_query:
        if dept:
            department_moods.append({
                "name": dept,
                "average_mood": round(float(avg_mood), 1)
            })

    # 8. Sınıflara Göre Ortalama Mood
    grade_mood_query = db.session.query(
        User.grade,
        func.avg(MoodEntry.mood_value)
    ).join(MoodEntry, User.id == MoodEntry.user_id)\
     .filter(User.grade.isnot(None))\
     .group_by(User.grade).all()

    grade_moods = []
    for grade, avg_mood in grade_mood_query:
        if grade:
            grade_moods.append({
                "name": f"{grade}. Sınıf",
                "average_mood": round(float(avg_mood), 1)
            })

    return jsonify({
        "total_students": total_students,
        "active_users_last_7_days": active_users,
        "mood_distribution_percent": mood_distribution,
        "top_forum_category": top_category_name,
        "weekly_post_trend": weekly_trend,
        "active_crisis_alerts": active_alerts,
        "department_moods": department_moods,
        "grade_moods": grade_moods
    }), 200


@pdr_bp.route('/identity-request', methods=['POST'])
@jwt_required()
def create_identity_request():

    # PDR uzmanının tehlikeli / endişe verici bir gönderi için öğrencinin kimliğini talep etmesini sağlar.
    current_user_id = int(get_jwt_identity())
    
    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    data = request.get_json()
    if not data:
        return jsonify({"error": "Geçersiz veri."}), 400

    post_id = data.get('post_id')
    reason = data.get('reason')

    if not post_id or not reason:
        return jsonify({"error": "Gönderi ID ve sebep alanları zorunludur."}), 400

    if len(reason.strip()) < 10:
        return jsonify({"error": "Sebep en az 10 karakter olmalıdır."}), 400

    post = ForumPost.query.get(post_id)
    if not post:
        return jsonify({"error": "Gönderi bulunamadı."}), 404

    # Daha önce aynı post için beklemede olan veya onaylanmış bir talep var mı?
    existing_request = IdentityRequest.query.filter_by(requested_by=current_user_id, post_id=post_id).first()
    if existing_request and existing_request.status != IdentityRequestStatus.reddedildi:
        return jsonify({"error": "Bu gönderi için zaten aktif bir kimlik talebiniz bulunuyor."}), 400

    new_request = IdentityRequest(
        requested_by=current_user_id,
        post_id=post_id,
        reason=reason.strip()
    )

    db.session.add(new_request)
    db.session.commit()

    return jsonify({"message": "Kimlik talebiniz admin onayına sunuldu."}), 201


@pdr_bp.route('/identity-requests', methods=['GET'])
@jwt_required()
def get_pdr_identity_requests():
    """
    PDR uzmanının oluşturduğu kimlik taleplerinin durumunu listeler.
    Eğer talep onaylandıysa (approved), öğrencinin kimlik bilgileri de döndürülür.
    """
    current_user_id = int(get_jwt_identity())
    
    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    requests = IdentityRequest.query.filter_by(requested_by=current_user_id).order_by(IdentityRequest.created_at.desc()).all()
    
    results = []
    for req in requests:
        req_data = {
            "id": req.id,
            "post_id": req.post_id,
            "reason": req.reason,
            "status": req.status.value if hasattr(req.status, 'value') else req.status,
            "created_at": req.created_at.isoformat() if req.created_at else None,
            "reviewed_at": req.reviewed_at.isoformat() if req.reviewed_at else None
        }

        # Eğer onaylanmışsa, öğrencinin bilgilerini ekle
        if req.status == IdentityRequestStatus.onaylandi:
            post = ForumPost.query.get(req.post_id)
            if post and post.user:
                student = post.user
                req_data["student_info"] = {
                    "email": student.auth.email if student.auth else "Bilinmiyor",
                    "department": student.department or "Bilinmiyor",
                    "grade": student.grade,
                    "anonymous_name": student.anonymous_profile.anonymous_name if student.anonymous_profile else "Bilinmiyor"
                }

        results.append(req_data)

    return jsonify({"identity_requests": results}), 200
