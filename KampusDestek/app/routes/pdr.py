"""
KampusDestek - PDR İstatistikleri ve Kimlik Talepleri
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, UserRole, MoodEntry, ForumPost, ForumComment, CrisisAlert, IdentityRequest, IdentityRequestStatus
from datetime import datetime, timedelta, timezone
from sqlalchemy import func

pdr_bp = Blueprint('pdr', __name__)

def _pdr_required(current_user_id: int):
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 403
    if user.role not in (UserRole.pdr_uzmani, UserRole.admin):
        return jsonify({"error": "Bu işlem yalnızca PDR uzmanlarına özeldir."}), 403
    return None

@pdr_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_pdr_stats():
    current_user_id = int(get_jwt_identity())
    error_response = _pdr_required(current_user_id)
    if error_response: return error_response

    now = datetime.now(timezone.utc)
    seven_days_ago = now - timedelta(days=7)
    seven_days_ago_date = seven_days_ago.date()
    thirty_days_ago_date = (now - timedelta(days=30)).date()  # 🆕 30 günlük sınır eklendi

    total_students = User.query.filter_by(role=UserRole.ogrenci).count()

    active_users = db.session.query(func.count(func.distinct(MoodEntry.user_id)))\
        .filter(MoodEntry.entry_date >= seven_days_ago_date).scalar() or 0

    # 🆕 Mood sayımlarına son 30 gün filtresi eklendi
    mood_counts = db.session.query(MoodEntry.mood_value, func.count(MoodEntry.id))\
        .filter(MoodEntry.entry_date >= thirty_days_ago_date)\
        .group_by(MoodEntry.mood_value).all()
    
    total_moods = sum(count for _, count in mood_counts)
    mood_distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    if total_moods > 0:
        for val, count in mood_counts:
            mood_distribution[val] = round((count / total_moods) * 100, 1)

    top_category = db.session.query(ForumPost.category, func.count(ForumPost.id))\
        .group_by(ForumPost.category).order_by(func.count(ForumPost.id).desc()).first()
    
    top_category_name = getattr(top_category[0], 'value', top_category[0]) if top_category else "Henüz veri yok"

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

    active_alerts = CrisisAlert.query.filter_by(resolved=False).count()

    dept_mood_query = db.session.query(
        User.department,
        func.avg(MoodEntry.mood_value)
    ).join(MoodEntry, User.id == MoodEntry.user_id)\
     .filter(User.department.isnot(None))\
     .group_by(User.department).all()

    department_moods = [{"name": dept, "average_mood": round(float(avg_mood), 1)} for dept, avg_mood in dept_mood_query if dept]

    grade_mood_query = db.session.query(
        User.grade,
        func.avg(MoodEntry.mood_value)
    ).join(MoodEntry, User.id == MoodEntry.user_id)\
     .filter(User.grade.isnot(None))\
     .group_by(User.grade).all()

    grade_moods = [{"name": f"{grade}. Sınıf", "average_mood": round(float(avg_mood), 1)} for grade, avg_mood in grade_mood_query if grade]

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

# Matrix Endpoint'i (Bölüm x Sınıf Çapraz Analizi)
@pdr_bp.route('/stats/dept-grade-matrix', methods=['GET'])
@jwt_required()
def dept_grade_matrix():
    """
    Bolum x Sinif capraz mood ortalamalarini doner.
    Sadece son 30 gunluk mood kayitlari uzerinden hesaplar.
    """
    current_user_id = int(get_jwt_identity())
    error_response = _pdr_required(current_user_id)
    if error_response: return error_response

    thirty_days_ago = datetime.now(timezone.utc).date() - timedelta(days=30)

    # SQL: GROUP BY department, grade
    results = (
        db.session.query(
            User.department,
            User.grade,
            func.avg(MoodEntry.mood_value).label("avg_mood"),
            func.count(MoodEntry.id).label("entry_count")
        )
        .join(MoodEntry, MoodEntry.user_id == User.id)
        .filter(
            User.role == UserRole.ogrenci,
            User.department.isnot(None),
            User.grade.isnot(None),
            MoodEntry.entry_date >= thirty_days_ago,
        )
        .group_by(User.department, User.grade)
        .order_by(User.department, User.grade)
        .all()
    )

    matrix = [
        {
            "department": dept,
            "grade": int(grade),
            "avg_mood": round(float(avg), 2),
            "entry_count": int(count),
        }
        for dept, grade, avg, count in results
    ]

    return jsonify({"matrix": matrix}), 200

@pdr_bp.route('/identity-request', methods=['POST'])
@jwt_required()
def create_identity_request():
    current_user_id = int(get_jwt_identity())
    error_response = _pdr_required(current_user_id)
    if error_response: return error_response

    data = request.get_json()
    if not data: return jsonify({"error": "Geçersiz veri."}), 400

    post_id = data.get('post_id')
    comment_id = data.get('comment_id')
    reason = data.get('reason')

    if not post_id or not reason:
        return jsonify({"error": "Gönderi ID ve sebep alanları zorunludur."}), 400

    if len(reason.strip()) < 10:
        return jsonify({"error": "Sebep en az 10 karakter olmalıdır."}), 400

    if comment_id:
        comment = ForumComment.query.get(comment_id)
        if not comment: return jsonify({"error": "Yorum bulunamadı."}), 404
        target_user_id = comment.user_id
        target_role = comment.user.role if comment.user else None
    else:
        post = ForumPost.query.get(post_id)
        if not post: return jsonify({"error": "Gönderi bulunamadı."}), 404
        target_user_id = post.user_id
        target_role = post.user.role if post.user else None

    if target_user_id == current_user_id:
        return jsonify({"error": "Kendi içeriğiniz için kimlik talebinde bulunamazsınız."}), 400
    if target_role in (UserRole.pdr_uzmani, UserRole.admin):
        return jsonify({"error": "PDR veya Admin içerikleri için kimlik talep edilemez."}), 400

    if comment_id:
        existing_request = IdentityRequest.query.filter_by(
            comment_id=comment_id,
            requested_by=current_user_id
        ).order_by(IdentityRequest.created_at.desc()).first()
    else:
        existing_request = IdentityRequest.query.filter_by(
            post_id=post_id,
            comment_id=None,
            requested_by=current_user_id
        ).order_by(IdentityRequest.created_at.desc()).first()
        
    if existing_request:
        status_val = getattr(existing_request.status, 'value', existing_request.status)
        if status_val == 'beklemede':
            return jsonify({
                "error": "Bu içerik için bekleyen bir talebiniz var. Admin henüz incelemedi."
            }), 400
        
    new_request = IdentityRequest(
        requested_by=current_user_id,
        post_id=post_id,
        comment_id=comment_id,
        reason=reason.strip()
    )

    db.session.add(new_request)
    db.session.commit()
    return jsonify({"message": "Kimlik talebiniz admin onayına sunuldu."}), 201


@pdr_bp.route('/identity-requests', methods=['GET'])
@jwt_required()
def get_pdr_identity_requests():
    current_user_id = int(get_jwt_identity())
    error_response = _pdr_required(current_user_id)
    if error_response: return error_response

    requests = IdentityRequest.query.filter_by(requested_by=current_user_id).order_by(IdentityRequest.created_at.desc()).all()
    
    results = []
    for req in requests:
        req_data = {
            "id": req.id,
            "post_id": req.post_id,
            "comment_id": getattr(req, 'comment_id', None),
            "reason": req.reason,
            "status": req.status.value if hasattr(req.status, 'value') else req.status,
            "created_at": req.created_at.isoformat() if req.created_at else None,
            "reviewed_at": req.reviewed_at.isoformat() if req.reviewed_at else None
        }

        status_val = getattr(req.status, 'value', req.status)
        if status_val == 'onaylandi':
            target_user = None
            if getattr(req, 'comment_id', None):
                comment = ForumComment.query.get(req.comment_id)
                if comment: target_user = comment.user
            else:
                post = ForumPost.query.get(req.post_id)
                if post: target_user = post.user

            if target_user:
                req_data["student_info"] = {
                    "email": target_user.auth.email if target_user.auth else "Bilinmiyor",
                    "department": target_user.department or "Bilinmiyor",
                    "grade": target_user.grade,
                    "anonymous_name": target_user.anonymous_profile.anonymous_name if target_user.anonymous_profile else "Bilinmiyor"
                }

        results.append(req_data)

    return jsonify({"identity_requests": results}), 200