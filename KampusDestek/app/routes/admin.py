"""
KampusDestek - Yonetim Islemleri Modulu
Bu modul, platform yoneticilerinin (Admin) icerik moderasyonu, kullanici disiplin islemleri,
hassas verilere erisim loglarini ve PDR uzmani hesaplarini yonetmesini saglar.
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, AuthUser, UserRole, ForumPost, ForumComment, Report, IdentityRequest, IdentityRequestStatus, AdminAccessLog, Warning
from datetime import datetime, timezone
from sqlalchemy import func, text
import bcrypt

admin_bp = Blueprint('admin', __name__)

def _admin_required(current_user_id: int):
    """
    Kullanicinin yonetici yetkilerini dogrular.
    Yetkisiz erisim durumunda 403 hata kodu doner.
    """
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({"error": "Kullanici bulunamadi."}), 403
    if user.role != UserRole.admin:
        return jsonify({"error": "Bu islem yalnizca yoneticilere ozeldir."}), 403
    return None

# -------------------------------------------------------------------
# MODERASYON VE RAPOR YONETIMI
# -------------------------------------------------------------------

# -------------------------------------------------------------------
# ADMIN GENEL SILME YETKILERI
# -------------------------------------------------------------------

@admin_bp.route('/posts/<int:post_id>', methods=['DELETE'])
@jwt_required()
def admin_delete_post(post_id):
    """Admin herhangi bir forum postunu (ozel veya duyuru) silebilir."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    post = ForumPost.query.get(post_id)
    if not post:
        return jsonify({"error": "Gonderi bulunamadi."}), 404

    db.session.delete(post)
    db.session.commit()

    return jsonify({"message": "Gonderi kalici olarak silindi."}), 200


@admin_bp.route('/pdr-users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_pdr_user(user_id):
    """Admin tarafindan PDR uzmani hesabini siler."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    target = User.query.get(user_id)
    if not target:
        return jsonify({"error": "Kullanici bulunamadi."}), 404

    if target.role != UserRole.pdr_uzmani:
        return jsonify({"error": "Bu islem yalnizca PDR uzmanlari icin kullanilabilir."}), 400

    # AuthUser silinince User + AnonymousProfile + tum cascade'ler otomatik gider
    if target.auth:
        db.session.delete(target.auth)
    else:
        db.session.delete(target)

    db.session.commit()
    return jsonify({"message": "PDR uzmani hesabi silindi."}), 200

@admin_bp.route('/reports', methods=['GET'])
@jwt_required()
def get_reports():
    """
    Sikayet bildirilmis ve sistem tarafindan otomatik gizlenmis gonderileri listeler.
    Gonderileri en son sikayet edilme tarihini de hesaplayarak Frontend'e iletir.
    """
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    hidden_posts = ForumPost.query.filter_by(is_hidden=True).all()
    results = []
    
    for post in hidden_posts:
        reports = Report.query.filter_by(post_id=post.id).all()
        report_categories = [r.category.value if hasattr(r.category, 'value') else r.category for r in reports if r.category]
        
        # Bu icerik icin daha once uyari verilmis mi kontrolu
        existing_warning = Warning.query.filter_by(user_id=post.user_id, post_id=post.id).first()
        author_department = post.user.department if post.user and post.user.department else "Bilinmiyor"
        
        # En son yapilan sikayetin tarihini bul (Yoksa postun kendi tarihini al)
        latest_report_time = post.created_at
        if reports:
            valid_times = [r.created_at for r in reports if r.created_at]
            if valid_times:
                latest_report_time = max(valid_times)
        
        results.append({
            "post_id": post.id,
            "author_id": post.user_id,
            "post_content": post.content,
            "author_department": author_department,
            "post_created_at": post.created_at.isoformat() if post.created_at else None,
            "latest_report_at": latest_report_time.isoformat() if latest_report_time else None,
            "total_reports": len(reports),
            "report_categories": report_categories,
            "is_warned": existing_warning is not None
        })
        
    return jsonify({"hidden_posts": results}), 200


@admin_bp.route('/reports/<int:post_id>/approve', methods=['POST'])
@jwt_required()
def approve_hidden_post(post_id):
    """Sikayet edilen icerigi temize cikarir ve tekrar foruma yansitir."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    post = ForumPost.query.get(post_id)
    if not post: return jsonify({"error": "Gonderi bulunamadi."}), 404

    post.is_hidden = False
    Report.query.filter_by(post_id=post.id).delete()
    db.session.commit()

    return jsonify({"message": "Gonderi onaylandi ve yayina alindi."}), 200


@admin_bp.route('/reports/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_hidden_post(post_id):
    """Kural ihlali iceren gonderiyi veritabanindan kalici olarak siler."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    post = ForumPost.query.get(post_id)
    if not post: return jsonify({"error": "Gonderi bulunamadi."}), 404

    db.session.delete(post)
    db.session.commit()

    return jsonify({"message": "Icerik kalici olarak silindi."}), 200

# -------------------------------------------------------------------
# PDR VE KIMLIK TALEPLERI YONETIMI
# -------------------------------------------------------------------

@admin_bp.route('/identity-requests', methods=['GET'])
@jwt_required()
def get_identity_requests():
    """PDR uzmanlari tarafindan olusturulan kimlik ifsa taleplerini listeler."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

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
    """
    PDR uzmanlarinin taleplerini onaylar veya reddeder.
    Onay durumunda islem otomatik olarak AdminAccessLog tablosuna kaydedilir.
    """
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    data = request.get_json()
    action = data.get('action')

    if action not in ['approve', 'reject']:
        return jsonify({"error": "Gecersiz islem tipi."}), 400

    req = IdentityRequest.query.get(request_id)
    if not req:
        return jsonify({"error": "Talep bulunamadi."}), 404

    status_val = req.status.value if hasattr(req.status, 'value') else req.status
    if status_val != 'beklemede':
        return jsonify({"error": "Bu talep zaten sonuclandirilmis."}), 400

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
            log_entry = AdminAccessLog(
                admin_id=current_user_id,
                target_user_id=target_user_id,
                post_id=req.post_id,
                reason=f"[PDR ONAYI] PDR Uzmani (ID: {req.requested_by}) talebiyle kimlik erisimi saglandi."
            )
            db.session.add(log_entry)

    db.session.commit()
    return jsonify({"message": "Islem basariyla tamamlandi."}), 200


@admin_bp.route('/reveal/<int:post_id>', methods=['POST'])
@jwt_required()
def reveal_identity(post_id):
    """Kritik durumlarda yoneticinin ogrenci kimligine dogrudan erismesini saglar."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    data = request.get_json()
    reason = data.get('reason', '')
    comment_id = data.get('comment_id')
    
    if len(reason.strip()) < 10:
        return jsonify({"error": "En az 10 karakterlik bir gerekce belirtmelisiniz."}), 400

    if comment_id:
        content = ForumComment.query.get(comment_id)
        student = content.user if content else None
    else:
        content = ForumPost.query.get(post_id)
        student = content.user if content else None

    if not student:
        return jsonify({"error": "Icerik veya sahibi bulunamadi."}), 404

    access_log = AdminAccessLog(
        admin_id=current_user_id,
        target_user_id=student.id,
        post_id=post_id,
        reason=reason.strip()
    )
    db.session.add(access_log)
    db.session.commit()

    return jsonify({
        "student_info": {
            "user_id": student.id,
            "email": student.auth.email if student.auth else "Bilinmiyor",
            "department": student.department or "Bilinmiyor",
            "grade": student.grade,
            "anonymous_name": student.anonymous_profile.anonymous_name if student.anonymous_profile else "Bilinmiyor"
        }
    }), 200

# -------------------------------------------------------------------
# KULLANICI UYARI VE CEZA YONETIMI
# -------------------------------------------------------------------

@admin_bp.route('/users/<int:user_id>/warn', methods=['POST'])
@jwt_required()
def warn_user(user_id):
    """
    Kullaniciya uyari gonderir. Mukerrer uyarilari engeller ve 
    kumulatif uyari sayisi 3'e ulastiginda hesabi otomatik askiya alir.
    """
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    data = request.get_json()
    reason = data.get('reason', '')
    post_id = data.get('post_id')
    comment_id = data.get('comment_id')

    if len(reason.strip()) < 5:
        return jsonify({"error": "Uyari sebebi en az 5 karakter olmalidir."}), 400

    if post_id:
        duplicate = Warning.query.filter_by(user_id=user_id, post_id=post_id).first()
        if duplicate:
            return jsonify({"error": "Bu icerik icin kullanici zaten uyarilmis."}), 400

    target_user = User.query.get(user_id)
    if not target_user: return jsonify({"error": "Kullanici bulunamadi."}), 404

    new_warning = Warning(
        user_id=target_user.id, 
        admin_id=current_user_id, 
        reason=reason.strip(),
        post_id=post_id,
        comment_id=comment_id
    )
    db.session.add(new_warning)
    db.session.commit()

    warning_count = Warning.query.filter_by(user_id=target_user.id).count()
    
    if warning_count >= 3:
        target_user.is_banned = True
        db.session.commit()
        return jsonify({"message": f"Uyari eklendi. Toplam {warning_count} ihlal nedeniyle hesap askiya alindi."}), 200

    return jsonify({"message": f"Kullanici uyarildi. (Guncel Ihlal: {warning_count}/3)"}), 200


@admin_bp.route('/users/<int:user_id>/ban', methods=['POST'])
@jwt_required()
def toggle_ban_user(user_id):
    """Kullanici hesabini manuel olarak askiya alir veya aktif eder."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    target_user = User.query.get(user_id)
    if not target_user: return jsonify({"error": "Kullanici bulunamadi."}), 404

    target_user.is_banned = not target_user.is_banned
    db.session.commit()

    status = "askiya alindi" if target_user.is_banned else "aktif edildi"
    return jsonify({"message": f"Kullanici hesabi {status}."}), 200

# -------------------------------------------------------------------
# SISTEM METRIKLERI VE LOGLAR
# -------------------------------------------------------------------

@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_admin_stats():
    """Yonetim paneli genel metrikleri."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    return jsonify({
        "total_users": User.query.count(),
        "total_posts": ForumPost.query.count(),
        "total_comments": ForumComment.query.count(),
        "reported_posts": db.session.query(func.count(func.distinct(Report.post_id))).scalar() or 0,
        "banned_users": User.query.filter_by(is_banned=True).count(),
        "warned_users": db.session.query(func.count(func.distinct(Warning.user_id))).scalar() or 0,
        "identity_access_logs": AdminAccessLog.query.count()
    }), 200


@admin_bp.route('/access-logs', methods=['GET'])
@jwt_required()
def get_access_logs():
    """Tum kimlik ifsa loglarini listeler."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    logs = AdminAccessLog.query.order_by(AdminAccessLog.accessed_at.desc()).limit(100).all()
    results = []
    
    for log in logs:
        results.append({
            "id": log.id,
            "admin_id": log.admin_id,
            "target_user_id": log.target_user_id,
            "post_id": log.post_id,
            "reason": log.reason,
            "accessed_at": log.accessed_at.isoformat() if log.accessed_at else None
        })
        
    return jsonify({"access_logs": results}), 200

# -------------------------------------------------------------------
# PDR UZMANI YONETIMI
# -------------------------------------------------------------------

@admin_bp.route('/create-pdr', methods=['POST'])
@jwt_required()
def create_pdr():
    """Admin tarafindan yeni bir PDR uzmani hesabi olusturulmasini saglar."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    department = (data.get('department') or '').strip()

    if not email or not email.endswith("@arel.edu.tr"):
        return jsonify({"error": "PDR uzmanlari icin @arel.edu.tr uzantili email gereklidir."}), 400

    if not password or len(password) < 8:
        return jsonify({"error": "Sifre en az 8 karakter olmalidir."}), 400

    if not department:
        return jsonify({"error": "Departman alani zorunludur."}), 400

    if AuthUser.query.filter_by(email=email).first():
        return jsonify({"error": "Bu email adresi zaten kayitli."}), 409

    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    # PDR yetkililerinin mailleri otomatik olarak dogrulanmis kabul edilir.
    auth_user = AuthUser(email=email, password_hash=password_hash, email_verified=True)
    db.session.add(auth_user)
    db.session.flush()

    user = User(
        auth_id=auth_user.id,
        role=UserRole.pdr_uzmani,
        department=department
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({
        "message": "PDR uzmani hesabi basariyla olusturuldu.",
        "pdr_user": {
            "user_id": user.id,
            "email": email,
            "department": department
        }
    }), 201


@admin_bp.route('/pdr-users', methods=['GET'])
@jwt_required()
def list_pdr_users():
    """Sistemde kayitli tum PDR uzmanlarini listeler."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    pdr_users = User.query.filter_by(role=UserRole.pdr_uzmani).all()
    results = []
    
    for user in pdr_users:
        results.append({
            "user_id": user.id,
            "email": user.auth.email if user.auth else "Bilinmiyor",
            "department": user.department,
            "created_at": user.created_at.isoformat() if user.created_at else None
        })

    return jsonify({"pdr_users": results, "total": len(results)}), 200