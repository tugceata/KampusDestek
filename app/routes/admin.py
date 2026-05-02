"""
KampusDestek - Admin / Yönetim İşlemleri
=========================================
Admin rolündeki kullanıcıların şikayet edilen
içerikleri görüntülemesi ve yönetmesi için kullanılır.
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, UserRole, ForumPost, Report, IdentityRequest, IdentityRequestStatus
from datetime import datetime, timezone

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
    Her gönderi için toplam şikayet sayısını ve hangi sebeplerden (kategori)
    şikayet edildiğini ekrana getirir.
    """
    current_user_id = int(get_jwt_identity())
    
    # Sadece adminler görebilir
    error_response = _admin_required(current_user_id)
    if error_response:
        return error_response

    # Çok şikayet aldığı için sistemi korumak adına gizlenmiş (is_hidden=True) gönderileri bul
    hidden_posts = ForumPost.query.filter_by(is_hidden=True).all()
    
    results = []
    
    for post in hidden_posts:
        # Bu post için yapılmış tüm şikayetleri veritabanından çek
        reports = Report.query.filter_by(post_id=post.id).all()
        
        # Hangi kategoriden (spam, küfür vb.) kaç kere şikayet edildiğini sayalım
        report_categories = []
        for r in reports:
            # Örneğin "kufur", "spam" gibi değerleri listeye ekliyoruz
            if r.category:
                report_categories.append(r.category.value)
        
        # Gönderiyi oluşturan kişinin sadece bölümü (şimdilik anonim kalmalı)
        author_department = post.user.department if post.user and post.user.department else "Bilinmiyor"
        
        results.append({
            "post_id": post.id,
            "post_content": post.content,
            "author_department": author_department,
            "post_created_at": post.created_at.isoformat() if post.created_at else None,
            "total_reports": len(reports),
            "report_categories": report_categories # Şikayet sebepleri listesi
        })
        
    return jsonify({
        "message": "Şikayet edilen ve gizlenen gönderiler başarıyla listelendi.",
        "hidden_posts": results
    }), 200


@admin_bp.route('/identity-requests', methods=['GET'])
@jwt_required()
def get_identity_requests():
    """
    PDR uzmanları tarafından açılan kimlik taleplerini (pending, approved, rejected) listeler.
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
            "pdr_id": req.pdr_id,
            "post_id": req.post_id,
            "reason": req.reason,
            "status": req.status.value,
            "created_at": req.created_at.isoformat() if req.created_at else None,
            "reviewed_at": req.reviewed_at.isoformat() if req.reviewed_at else None,
            "reviewed_by": req.reviewed_by
        })

    return jsonify({"identity_requests": results}), 200


@admin_bp.route('/identity-requests/<int:request_id>/review', methods=['POST'])
@jwt_required()
def review_identity_request(request_id):
    """
    Adminin PDR kimlik talebini onaylaması (approved) veya reddetmesi (rejected).
    """
    current_user_id = int(get_jwt_identity())
    
    error_response = _admin_required(current_user_id)
    if error_response:
        return error_response

    data = request.get_json()
    if not data:
        return jsonify({"error": "Geçersiz veri."}), 400

    action = data.get('action') # 'approve' veya 'reject'
    if action not in ['approve', 'reject']:
        return jsonify({"error": "Geçerli bir işlem (approve/reject) belirtilmeli."}), 400

    req = IdentityRequest.query.get(request_id)
    if not req:
        return jsonify({"error": "Talep bulunamadı."}), 404

    if req.status != IdentityRequestStatus.pending:
        return jsonify({"error": "Bu talep zaten değerlendirilmiş."}), 400

    req.status = IdentityRequestStatus.approved if action == 'approve' else IdentityRequestStatus.rejected
    req.reviewed_at = datetime.now(timezone.utc)
    req.reviewed_by = current_user_id

    db.session.commit()

    if req.status == IdentityRequestStatus.approved:
        return jsonify({"message": "Talep onaylandı, öğrenci kimliği PDR'ye açıldı."}), 200
    else:
        return jsonify({"message": "Talep reddedildi."}), 200
