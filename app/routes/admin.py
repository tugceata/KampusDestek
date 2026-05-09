"""
KampusDestek - Admin / Yönetim İşlemleri
Admin rolündeki kullanıcıların şikayet edilen
içerikleri görüntülemesi ve yönetmesi için kullanılır.
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, UserRole, ForumPost, ForumComment, Report, IdentityRequest, IdentityRequestStatus, AdminAccessLog, Warning
from datetime import datetime, timezone
from sqlalchemy import func

# İŞTE SİLİNEN O KRİTİK SATIR BURASI :)
admin_bp = Blueprint('admin', __name__)

def _admin_required(current_user_id: int):
    """Kullanıcının yönetici (admin) olup olmadığını denetler."""
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 403
    if user.role != UserRole.admin:
        return jsonify({"error": "Bu işlem yalnızca yöneticilere özeldir."}), 403
    return None

@admin_bp.route('/reports', methods=['GET'])
@jwt_required()
def get_reports():
    """
    Şikayet edilerek otomatik gizlenmiş tüm forum gönderilerini listeler.
    Her gönderi için toplam şikayet sayısını ve hangi kategori şikayet edildiğini ekrana getirir.
    """
    current_user_id = int(get_jwt_identity())
    
    error_response = _admin_required(current_user_id)
    if error_response:
        return error_response

    hidden_posts = ForumPost.query.filter_by(is_hidden=True).all()
    results = []
    
    for post in hidden_posts:
        reports = Report.query.filter_by(post_id=post.id).all()
        
        report_categories = []
        for r in reports:
            if r.category:
                report_categories.append(r.category.value if hasattr(r.category, 'value') else r.category)
        
        author_department = post.user.department if post.user and post.user.department else "Bilinmiyor"
        
        results.append({
            "post_id": post.id,
            "author_id": post.user_id,
            "post_content": post.content,
            "author_department": author_department,
            "post_created_at": post.created_at.isoformat() if post.created_at else None,
            "total_reports": len(reports),
            "report_categories": report_categories
        })
        
    return jsonify({
        "message": "Şikayet edilen ve gizlenen gönderiler başarıyla listelendi.",
        "hidden_posts": results
    }), 200


@admin_bp.route('/identity-requests', methods=['GET'])
@jwt_required()
def get_identity_requests():
    """
    PDR uzmanları tarafından açılan kimlik taleplerini listeler.
    """
    current_user_id = int(get_jwt_identity())
    
    error_response = _admin_required(current_user_id)
    if error_response:
        return error_response

    requests = IdentityRequest.query.order_by(IdentityRequest.created_at.desc()).all()
    
    results = []
    for req in requests:
        results.append({
            "id": req.id,
            "pdr_id": req.requested_by,
            "post_id": req.post_id,
            "comment_id": getattr(req, 'comment_id', None),
            "reason": req.reason,
            "status": req.status.value if hasattr(req.status, 'value') else req.status,
            "created_at": req.created_at.isoformat() if req.created_at else None,
            "reviewed_at": req.reviewed_at.isoformat() if req.reviewed_at else None,
            "reviewed_by": req.reviewed_by
        })

    return jsonify({"identity_requests": results}), 200


@admin_bp.route('/identity-requests/<int:request_id>/review', methods=['POST'])
@jwt_required()
def review_identity_request(request_id):
    """Adminin PDR kimlik talebini onaylaması veya reddetmesi"""
    current_user_id = int(get_jwt_identity())
    
    error_response = _admin_required(current_user_id)
    if error_response:
        return error_response

    data = request.get_json()
    if not data:
        return jsonify({"error": "Geçersiz veri."}), 400

    action = data.get('action')
    if action not in ['approve', 'reject']:
        return jsonify({"error": "Geçerli bir işlem (approve/reject) belirtilmeli."}), 400

    req = IdentityRequest.query.get(request_id)
    if not req:
        return jsonify({"error": "Talep bulunamadı."}), 404

    status_val = req.status.value if hasattr(req.status, 'value') else req.status
    if status_val != 'beklemede':
        return jsonify({"error": "Bu talep zaten değerlendirilmiş."}), 400

    req.status = IdentityRequestStatus.onaylandi if action == 'approve' else IdentityRequestStatus.reddedildi
    req.reviewed_at = datetime.now(timezone.utc)
    req.reviewed_by = current_user_id

    if action == 'approve':
        target_user_id = None
        if req.comment_id:
            comment = ForumComment.query.get(req.comment_id)
            if comment: target_user_id = comment.user_id
        else:
            post = ForumPost.query.get(req.post_id)
            if post: target_user_id = post.user_id
        
        if target_user_id:
            access_log = AdminAccessLog(
                admin_id=current_user_id,
                target_user_id=target_user_id,
                post_id=req.post_id,
                reason=f"[PDR ONAYI] PDR Uzmanı (ID: {req.requested_by}) tarafından istenen kimlik talebi onaylandı."
            )
            db.session.add(access_log)

    db.session.commit()

    if action == 'approve':
        return jsonify({"message": "Talep onaylandı, öğrenci kimliği PDR'ye açıldı ve loglandı."}), 200
    else:
        return jsonify({"message": "Talep reddedildi."}), 200


@admin_bp.route('/reports/<int:post_id>/approve', methods=['POST'])
@jwt_required()
def approve_hidden_post(post_id):
    """Şikayet edilip gizlenmiş bir forum gönderisini onaylayarak (is_hidden=False) tekrar görünür hale getirir."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    post = ForumPost.query.get(post_id)
    if not post: return jsonify({"error": "Gönderi bulunamadı."}), 404

    post.is_hidden = False
    Report.query.filter_by(post_id=post.id).delete()
    db.session.commit()

    return jsonify({"message": "Gönderi onaylandı ve tekrar görünür hale getirildi."}), 200


@admin_bp.route('/reports/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_hidden_post(post_id):
    """Şikayet edilmiş gönderiyi admin olarak kalıcı siler."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    post = ForumPost.query.get(post_id)
    if not post: return jsonify({"error": "Gönderi bulunamadı."}), 404

    db.session.delete(post)
    db.session.commit()

    return jsonify({"message": "Gönderi kalıcı olarak silindi."}), 200


@admin_bp.route('/reveal/<int:post_id>', methods=['POST'])
@jwt_required()
def reveal_identity(post_id):
    """Ciddi vakalarda adminin doğrudan öğrenci kimliğine erişmesini sağlar."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    data = request.get_json()
    if not data:
        return jsonify({"error": "Geçersiz veri."}), 400

    reason = data.get('reason', '')
    comment_id = data.get('comment_id')
    
    if not reason or len(reason.strip()) < 10:
        return jsonify({"error": "Geçerli bir sebep belirtmelisiniz (en az 10 karakter)."}), 400

    if comment_id:
        comment = ForumComment.query.get(comment_id)
        if not comment: return jsonify({"error": "Yorum bulunamadı."}), 404
        student = comment.user
    else:
        post = ForumPost.query.get(post_id)
        if not post: return jsonify({"error": "Gönderi bulunamadı."}), 404
        student = post.user

    if not student: return jsonify({"error": "Bu içeriğin sahibi bulunamadı."}), 404

    access_log = AdminAccessLog(
        admin_id=current_user_id,
        target_user_id=student.id,
        post_id=post_id,
        reason=reason.strip()
    )
    db.session.add(access_log)
    db.session.commit()

    return jsonify({
        "message": "Kimlik bilgisine erişim sağlandı ve loglandı.",
        "student_info": {
            "user_id": student.id,
            "email": student.auth.email if student.auth else "Bilinmiyor",
            "department": student.department or "Bilinmiyor",
            "grade": student.grade,
            "anonymous_name": student.anonymous_profile.anonymous_name if student.anonymous_profile else "Bilinmiyor"
        }
    }), 200


@admin_bp.route('/users/<int:user_id>/warn', methods=['POST'])
@jwt_required()
def warn_user(user_id):
    """Adminin bir kullanıcıya uyarı (warning) vermesini sağlar."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    data = request.get_json()
    reason = data.get('reason', '')
    if not reason or len(reason.strip()) < 5:
        return jsonify({"error": "Geçerli bir uyarı sebebi belirtmelisiniz (en az 5 karakter)."}), 400

    target_user = User.query.get(user_id)
    if not target_user: return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    warning = Warning(user_id=target_user.id, admin_id=current_user_id, reason=reason.strip())
    db.session.add(warning)

    warning_count = Warning.query.filter_by(user_id=target_user.id).count()
    if warning_count + 1 >= 3:
        target_user.is_banned = True

    db.session.commit()

    if target_user.is_banned:
        return jsonify({"message": "Uyarı eklendi. Kullanıcı 3 uyarı sınırına ulaştığı için hesabı otomatik askıya alındı."}), 200

    return jsonify({"message": "Kullanıcıya başarıyla uyarı verildi."}), 200


@admin_bp.route('/users/<int:user_id>/ban', methods=['POST'])
@jwt_required()
def toggle_ban_user(user_id):
    """Adminin bir kullanıcıyı manuel olarak banlamasını veya banını kaldırmasını sağlar."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    target_user = User.query.get(user_id)
    if not target_user: return jsonify({"error": "Kullanıcı bulunamadı."}), 404

    target_user.is_banned = not target_user.is_banned
    db.session.commit()

    status = "askıya alındı" if target_user.is_banned else "yeniden aktif edildi"
    return jsonify({"message": f"Kullanıcı hesabı başarıyla {status}."}), 200


@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_admin_stats():
    """Platformun genel kullanım metriklerini admin için getirir."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    total_users = User.query.count()
    total_posts = ForumPost.query.count()
    total_comments = ForumComment.query.count()
    reported_posts_count = db.session.query(func.count(func.distinct(Report.post_id))).scalar() or 0
    banned_users_count = User.query.filter_by(is_banned=True).count()
    warned_users_count = db.session.query(func.count(func.distinct(Warning.user_id))).scalar() or 0
    identity_access_log_count = AdminAccessLog.query.count()

    return jsonify({
        "total_users": total_users,
        "total_posts": total_posts,
        "total_comments": total_comments,
        "reported_posts": reported_posts_count,
        "banned_users": banned_users_count,
        "warned_users": warned_users_count,
        "identity_access_logs": identity_access_log_count
    }), 200