from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, ForumPost, ForumVote, ForumComment, User, ForumCategory, Report, ReportCategory, UserRole

forum_bp = Blueprint('forum', __name__)

# Kaç şikayette içerik otomatik gizlenir
REPORT_THRESHOLD = 3

@forum_bp.route('/posts', methods=['GET'])
@jwt_required()
def get_posts():
    """
    Tüm forum postlarını listeleyip filtreler.
    Sayfalama, arama, kategori filtresi ve sıralama (newest/popular) destekler.
    """
    current_user_id = int(get_jwt_identity())
    
    # Query Parametreleri
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    category = request.args.get('category', type=str)
    search = request.args.get('search', type=str)
    sort = request.args.get('sort', 'newest', type=str) # varsayılan newest

    query = ForumPost.query.filter_by(is_hidden=False)

    # Kategori Filtresi
    if category:
        try:
            enum_cat = ForumCategory(category)
            query = query.filter(ForumPost.category == enum_cat)
        except ValueError:
            pass # Geçersiz kategoriyse filtrelemeyi es geç veya hata dön (es geçiyoruz)

    # Arama Filtresi
    if search:
        query = query.filter(ForumPost.content.ilike(f"%{search}%"))

    # Sıralama: Önce PDR duyuruları (is_pdr_announcement=True), sonra popülerlik/tarih
    if sort == 'popular':
        query = query.order_by(ForumPost.is_pdr_announcement.desc(), ForumPost.upvote_count.desc(), ForumPost.created_at.desc())
    else:
        query = query.order_by(ForumPost.is_pdr_announcement.desc(), ForumPost.created_at.desc())

    # Sayfalama
    paginated_posts = query.paginate(page=page, per_page=per_page, error_out=False)
    posts = paginated_posts.items
    
    # Kullanıcının hangi postlara upvote attığını bul (frontend'de butonu seçili göstermek için)
    user_votes = ForumVote.query.filter_by(user_id=current_user_id).all()
    upvoted_post_ids = [vote.post_id for vote in user_votes]
    
    # Tüm sonuçları formatla
    results = []
    for post in posts:
        # Anonimlik için kullanıcının bölümünü al. Eğer duyuruysa PDR Uzmanı göster.
        if post.is_pdr_announcement:
            author_department = "PDR Uzmanı"
        else:
            author_department = post.user.department if post.user and post.user.department else "Bilinmiyor"

        results.append({
            "id": post.id,
            "author_department": author_department,
            "category": post.category.value if post.category else None,
            "content": post.content,
            "upvote_count": post.upvote_count,
            "comment_count": post.comment_count,
            "created_at": post.created_at.isoformat() if post.created_at else None,
            "is_upvoted_by_user": post.id in upvoted_post_ids,
            "is_pdr_announcement": post.is_pdr_announcement
        })
        
    return jsonify({
        "items": results,
        "total": paginated_posts.total,
        "pages": paginated_posts.pages,
        "current_page": paginated_posts.page,
        "per_page": paginated_posts.per_page
    }), 200


@forum_bp.route('/posts/<int:post_id>/upvote', methods=['POST'])
@jwt_required()
def toggle_upvote(post_id):
    """
    Belirtilen post için upvote işlemini toggle (aç/kapat) yapar.
    Kullanıcı daha önce oy vermişse oyu geri alır, vermemişse oy ekler.
    """
    current_user_id = int(get_jwt_identity())
    
    post = ForumPost.query.get(post_id)
    if not post:
        return jsonify({"error": "Gönderi bulunamadı"}), 404
        
    if post.is_hidden:
        return jsonify({"error": "Bu gönderi gizlenmiştir"}), 403

    # Kullanıcının bu post için daha önceden oyu var mı kontrol et
    existing_vote = ForumVote.query.filter_by(post_id=post_id, user_id=current_user_id).first()
    
    if existing_vote:
        # Oy varsa geri al (toggle)
        db.session.delete(existing_vote)
        
        # upvote_count değerini güvenli bir şekilde azalt
        if post.upvote_count > 0:
            post.upvote_count -= 1
        
        db.session.commit()
        
        return jsonify({
            "message": "Beğeni geri alındı", 
            "upvoted": False,
            "upvote_count": post.upvote_count
        }), 200
        
    else:
        # Oy yoksa ekle
        new_vote = ForumVote(post_id=post_id, user_id=current_user_id)
        db.session.add(new_vote)
        
        post.upvote_count += 1
        db.session.commit()
        
        return jsonify({
            "message": "Beğeni eklendi", 
            "upvoted": True,
            "upvote_count": post.upvote_count
        }), 200

@forum_bp.route('/posts', methods=['POST'])
@jwt_required()
def create_post():
    """
    Yeni bir forum postu oluşturur. (Anonim, sadece kategori ve içerik)
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    
    category_str = data.get('category')
    content = data.get('content')
    is_pdr_announcement = bool(data.get('is_pdr_announcement', False))
    
    author = User.query.get(current_user_id)
    
    # Duyuru Kontrolü
    if is_pdr_announcement:
        if not author or author.role not in (UserRole.pdr_uzmani, UserRole.admin):
            return jsonify({"error": "Sadece PDR uzmanları duyuru oluşturabilir"}), 403
        # Duyurular arayüzde kategori sormadığından doğrudan "duyuru" kategorisine alınır
        category_enum = ForumCategory.duyuru
    else:
        # Normal postlarda kategori zorunlu
        if not category_str:
            return jsonify({"error": "Kategori zorunludur"}), 400
        try:
            category_enum = ForumCategory(category_str)
        except ValueError:
            return jsonify({"error": "Geçersiz kategori"}), 400

        
    # İçerik Doğrulama
    if not content or not content.strip():
        return jsonify({"error": "İçerik boş olamaz"}), 400
        
    content_len = len(content.strip())
    if content_len < 10 or content_len > 2000:
        return jsonify({"error": "İçerik 10 ile 2000 karakter arasında olmalıdır"}), 400
        
    new_post = ForumPost(
        user_id=current_user_id,
        category=category_enum,
        content=content.strip(),
        is_pdr_announcement=is_pdr_announcement
    )
    
    db.session.add(new_post)
    db.session.commit()
    
    # Eğer PDR duyurusuysa yazar bölümü "PDR Uzmanı" olarak görünür
    if new_post.is_pdr_announcement:
        author_department = "PDR Uzmanı"
    else:
        author_department = author.department if author and author.department else "Bilinmiyor"
    
    return jsonify({
        "message": "Gönderi başarıyla oluşturuldu",
        "post": {
            "id": new_post.id,
            "author_department": author_department,
            "category": new_post.category.value,
            "content": new_post.content,
            "upvote_count": new_post.upvote_count,
            "comment_count": new_post.comment_count,
            "created_at": new_post.created_at.isoformat(),
            "is_pdr_announcement": new_post.is_pdr_announcement
        }
    }), 201

@forum_bp.route('/posts/<int:post_id>', methods=['GET'])
@jwt_required()
def get_post_detail(post_id):
    """
    Belirli bir postun detayını ve ona ait yorumları anonim olarak getirir.
    """
    current_user_id = int(get_jwt_identity())
    post = ForumPost.query.get(post_id)
    
    if not post or post.is_hidden:
        return jsonify({"error": "Gönderi bulunamadı"}), 404
        
    # Post sahibinin detayları
    if post.is_pdr_announcement:
        author_department = "PDR Uzmanı"
    else:
        author_department = post.user.department if post.user and post.user.department else "Bilinmiyor"
    
    # Kullanıcının postu upvote edip etmediği
    user_vote = ForumVote.query.filter_by(post_id=post.id, user_id=current_user_id).first()
    is_upvoted = user_vote is not None
    
    # Yorumları çek
    comments = ForumComment.query.filter_by(post_id=post.id).order_by(ForumComment.created_at.asc()).all()
    comments_data = []
    
    for comment in comments:
        comment_author_dept = comment.user.department if comment.user and comment.user.department else "Bilinmiyor"
        
        comments_data.append({
            "id": comment.id,
            "author_department": comment_author_dept,
            "content": comment.content,
            "created_at": comment.created_at.isoformat() if comment.created_at else None
        })
        
    return jsonify({
        "id": post.id,
        "author_department": author_department,
        "category": post.category.value if post.category else None,
        "content": post.content,
        "upvote_count": post.upvote_count,
        "comment_count": post.comment_count,
        "created_at": post.created_at.isoformat() if post.created_at else None,
        "is_upvoted_by_user": is_upvoted,
        "is_pdr_announcement": post.is_pdr_announcement,
        "comments": comments_data
    }), 200

@forum_bp.route('/posts/<int:post_id>/comments', methods=['POST'])
@jwt_required()
def add_comment(post_id):
    """
    Belirli bir posta anonim olarak yeni bir yorum ekler.
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    content = data.get('content', '')
    
    # Post var mı kontrol et
    post = ForumPost.query.get(post_id)
    if not post or post.is_hidden:
        return jsonify({"error": "Gönderi bulunamadı"}), 404
        
    # İçerik sınırlarını kontrol et
    content_len = len(content.strip())
    if content_len < 2 or content_len > 2000:
        return jsonify({"error": "Yorum 2 ile 2000 karakter arasında olmalıdır"}), 400
        
    # Yorum oluştur
    new_comment = ForumComment(
        post_id=post.id,
        user_id=current_user_id,
        content=content.strip()
    )
    db.session.add(new_comment)
    
    # Yorum sayısını güncelle
    post.comment_count += 1
    
    db.session.commit()
    
    # Anonimlik için bölümü getir
    author = User.query.get(current_user_id)
    author_department = author.department if author and author.department else "Bilinmiyor"
    
    return jsonify({
        "message": "Yorum başarıyla eklendi",
        "comment": {
            "id": new_comment.id,
            "author_department": author_department,
            "content": new_comment.content,
            "created_at": new_comment.created_at.isoformat()
        }
    }), 201


@forum_bp.route('/posts/<int:post_id>/report', methods=['POST'])
@jwt_required()
def report_post(post_id):
    """
    Belirli bir forumu şikayet eder.
    
    Kabul edilen kategoriler: kufur, spam, zararli_tavsiye
    - Kullanıcı başına post başına bir şikayet hakkı vardır.
    - 3+ şikayet alan post otomatik olarak gizlenir (is_hidden=True).
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    # Post var mı?
    post = ForumPost.query.get(post_id)
    if not post:
        return jsonify({"error": "Post bulunamadı"}), 404

    if post.user_id == current_user_id:
        return jsonify({"error": "Kendi gönderinizi şikayet edemezsiniz."}), 400


    # Kategori doğrulama
    category_str = data.get('category')
    if not category_str:
        return jsonify({"error": "Şikayet kategorisi zorunludur. (kufur, spam, zararli_tavsiye)"}), 400

    try:
        report_category = ReportCategory(category_str)
    except ValueError:
        return jsonify({
            "error": "Geçersiz kategori. Kabul edilen değerler: kufur, spam, zararli_tavsiye"
        }), 400

    # Aynı kullanıcı aynı posta daha önce şikayet etmiş mi?
    existing_report = Report.query.filter_by(
        post_id=post_id,
        user_id=current_user_id
    ).first()

    if existing_report:
        return jsonify({
            "error": "Bu içeriği zaten şikayet ettiniz. Bir içeriği yalnızca bir kez şikayet edebilirsiniz."
        }), 409

    # Yeni şikayet kaydı oluştur
    new_report = Report(
        post_id=post_id,
        user_id=current_user_id,
        category=report_category
    )
    db.session.add(new_report)
    db.session.flush()  # ID almak için flush, commit henüz yok

    # Bu post için toplam şikayet sayısını hesapla
    total_reports = Report.query.filter_by(post_id=post_id).count()

    # Eşiğe ulaşıldıysa içeriği otomatik gizle
    auto_hidden = False
    if total_reports >= REPORT_THRESHOLD and not post.is_hidden:
        post.is_hidden = True
        auto_hidden = True

    db.session.commit()

    response = {
        "message": "Şikayetiniz alındı. İnceleme için gönderildi.",
        "report_count": total_reports,
        "auto_hidden": auto_hidden
    }

    if auto_hidden:
        response["info"] = "İçerik yeterli sayıda şikayet aldığı için otomatik olarak gizlendi ve admin incelemesine alındı."

    return jsonify(response), 201


@forum_bp.route('/announcements/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_announcement(post_id):
    # PDR uzmanı kendi duyurusunu, admin ise tüm duyuruları silebilir.
    current_user_id = int(get_jwt_identity())
    author = User.query.get(current_user_id)

    if not author or author.role not in (UserRole.pdr_uzmani, UserRole.admin):
        return jsonify({"error": "Bu işlem yalnızca PDR uzmanı veya yöneticilere özeldir."}), 403

    post = ForumPost.query.get(post_id)
    if not post:
        return jsonify({"error": "Gönderi bulunamadı."}), 404

    if not post.is_pdr_announcement:
        return jsonify({"error": "Bu endpoint yalnızca PDR duyurularını silmek için kullanılabilir."}), 400

    # Admin her duyuruyu silebilir; PDR uzmanı yalnızca kendi duyurusunu silebilir
    if author.role == UserRole.pdr_uzmani and post.user_id != current_user_id:
        return jsonify({"error": "Yalnızca kendi duyurularınızı silebilirsiniz."}), 403

    db.session.delete(post)
    db.session.commit()

    return jsonify({"message": "Duyuru başarıyla silindi."}), 200
