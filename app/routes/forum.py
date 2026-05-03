from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_
from app.models import db, ForumPost, ForumVote, ForumComment, User, ForumCategory, Report, ReportCategory, UserRole

forum_bp = Blueprint('forum', __name__)

# Kaç şikayette içerik otomatik gizlenir
REPORT_THRESHOLD = 3

def _post_category(post):
    """
    Duyurularda category alanını 'duyuru' olarak döndürür.
    Normal postlarda gerçek kategori değerini verir.
    """
    if post.is_pdr_announcement:
        return "duyuru"
    return post.category.value if post.category else None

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
    per_page = min(request.args.get('per_page', 20, type=int), 50)
    category = request.args.get('category', type=str)
    search = request.args.get('search', type=str)
    sort = request.args.get('sort', 'newest', type=str)

    # Temel filtre: Gizlenmemiş ve silinmemiş olanlar
    query = ForumPost.query.filter_by(is_hidden=False, is_deleted=False)

    # Kategori Filtresi
    if category:
        try:
            enum_cat = ForumCategory(category)
            # Seçilen kategori VEYA PDR duyurusu olanları getir
            query = query.filter(or_(ForumPost.category == enum_cat, ForumPost.is_pdr_announcement == True))
        except ValueError:
            pass

    # Arama Filtresi
    if search:
        query = query.filter(ForumPost.content.ilike(f"%{search}%"))

    # Sıralama: Önce PDR duyuruları, sonra popülerlik/tarih
    if sort == 'popular':
        query = query.order_by(ForumPost.is_pdr_announcement.desc(), ForumPost.upvote_count.desc(), ForumPost.created_at.desc())
    else:
        query = query.order_by(ForumPost.is_pdr_announcement.desc(), ForumPost.created_at.desc())

    # Sayfalama
    paginated_posts = query.paginate(page=page, per_page=per_page, error_out=False)
    posts = paginated_posts.items
    
    # Kullanıcının hangi postlara upvote attığını bul
    user_votes = ForumVote.query.filter_by(user_id=current_user_id).all()
    upvoted_post_ids = [vote.post_id for vote in user_votes]
    
    results = []
    for post in posts:
        # Anonimlik için kullanıcının bölümünü al. Eğer duyuruysa "PDR Uzmanı" göster.
        if post.is_pdr_announcement:
            author_department = "PDR Uzmanı"
        else:
            author_department = post.user.department if post.user and post.user.department else "Bilinmiyor"

        results.append({
            "id": post.id,
            "author_department": author_department,
            "category": _post_category(post),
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
    """
    current_user_id = int(get_jwt_identity())
    
    post = ForumPost.query.get(post_id)
    if not post or post.is_deleted:
        return jsonify({"error": "Gönderi bulunamadı"}), 404
        
    if post.is_hidden:
        return jsonify({"error": "Bu gönderi gizlenmiştir"}), 403

    existing_vote = ForumVote.query.filter_by(post_id=post_id, user_id=current_user_id).first()
    
    if existing_vote:
        db.session.delete(existing_vote)
        if post.upvote_count > 0:
            post.upvote_count -= 1
        db.session.commit()
        
        return jsonify({
            "message": "Beğeni geri alındı", 
            "upvoted": False,
            "upvote_count": post.upvote_count
        }), 200
    else:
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
    Yeni bir forum postu oluşturur.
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
        category_enum = None
    else:
        if not category_str:
            return jsonify({"error": "Kategori zorunludur"}), 400
        try:
            category_enum = ForumCategory(category_str)
        except ValueError:
            return jsonify({"error": "Geçersiz kategori"}), 400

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
    
    author_department = "PDR Uzmanı" if new_post.is_pdr_announcement else (author.department if author and author.department else "Bilinmiyor")
    
    return jsonify({
        "message": "Gönderi başarıyla oluşturuldu",
        "post": {
            "id": new_post.id,
            "author_department": author_department,
            "category": _post_category(new_post),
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
    Belirli bir postun detayını ve yorumlarını getirir.
    """
    current_user_id = int(get_jwt_identity())
    post = ForumPost.query.get(post_id)
    
    if not post or post.is_hidden or post.is_deleted:
        return jsonify({"error": "Gönderi bulunamadı"}), 404
        
    author_department = "PDR Uzmanı" if post.is_pdr_announcement else (post.user.department if post.user and post.user.department else "Bilinmiyor")
    
    user_vote = ForumVote.query.filter_by(post_id=post.id, user_id=current_user_id).first()
    is_upvoted = user_vote is not None
    
    # Sadece silinmemiş yorumları getir
    comments = ForumComment.query.filter_by(post_id=post.id, is_deleted=False).order_by(ForumComment.created_at.asc()).all()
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
        "category": _post_category(post),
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
    Belirli bir posta yeni bir yorum ekler.
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    content = data.get('content', '')
    
    post = ForumPost.query.get(post_id)
    if not post or post.is_hidden or post.is_deleted:
        return jsonify({"error": "Gönderi bulunamadı"}), 404
        
    content_len = len(content.strip())
    if content_len < 2 or content_len > 2000:
        return jsonify({"error": "Yorum 2 ile 2000 karakter arasında olmalıdır"}), 400
        
    new_comment = ForumComment(
        post_id=post.id,
        user_id=current_user_id,
        content=content.strip()
    )
    db.session.add(new_comment)
    post.comment_count += 1
    db.session.commit()
    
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
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    post = ForumPost.query.get(post_id)
    if not post or post.is_deleted:
        return jsonify({"error": "Post bulunamadı"}), 404

    if post.user_id == current_user_id:
        return jsonify({"error": "Kendi gönderinizi şikayet edemezsiniz."}), 400

    category_str = data.get('category')
    if not category_str:
        return jsonify({"error": "Şikayet kategorisi zorunludur."}), 400

    try:
        report_category = ReportCategory(category_str)
    except ValueError:
        return jsonify({"error": "Geçersiz kategori."}), 400

    existing_report = Report.query.filter_by(post_id=post_id, user_id=current_user_id).first()
    if existing_report:
        return jsonify({"error": "Bu içeriği zaten şikayet ettiniz."}), 409

    new_report = Report(post_id=post_id, user_id=current_user_id, category=report_category)
    db.session.add(new_report)
    db.session.flush()

    total_reports = Report.query.filter_by(post_id=post_id).count()

    auto_hidden = False
    if total_reports >= REPORT_THRESHOLD and not post.is_hidden:
        post.is_hidden = True
        auto_hidden = True

    db.session.commit()

    return jsonify({
        "message": "Şikayetiniz alındı.",
        "report_count": total_reports,
        "auto_hidden": auto_hidden
    }), 201

@forum_bp.route('/announcements/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_announcement(post_id):
    """
    PDR uzmanı veya admin duyuruyu silebilir (Soft-delete).
    """
    current_user_id = int(get_jwt_identity())
    author = User.query.get(current_user_id)

    if not author or author.role not in (UserRole.pdr_uzmani, UserRole.admin):
        return jsonify({"error": "Yetkisiz işlem."}), 403

    post = ForumPost.query.get(post_id)
    if not post or post.is_deleted:
        return jsonify({"error": "Gönderi bulunamadı."}), 404

    if not post.is_pdr_announcement:
        return jsonify({"error": "Bu işlem yalnızca duyurular içindir."}), 400

    if author.role == UserRole.pdr_uzmani and post.user_id != current_user_id:
        return jsonify({"error": "Yetkisiz işlem."}), 403

    post.is_deleted = True
    db.session.commit()

    return jsonify({"message": "Duyuru başarıyla silindi."}), 200
