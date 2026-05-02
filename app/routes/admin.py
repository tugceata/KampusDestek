"""
KampusDestek - Admin / Yönetim İşlemleri
=========================================
Admin rolündeki kullanıcıların şikayet edilen
içerikleri görüntülemesi ve yönetmesi için kullanılır.
"""

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, UserRole, ForumPost, Report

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
