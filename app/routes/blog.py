"""
KampusDestek - Blog Route'ları

PDR uzmanlarına yönelik blog yazısı oluşturma, düzenleme ve silme endpoint'leri.
Yayınlanan yazılar herkese açık, taslaklar yalnızca yazara görünür.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, BlogPost, User, UserRole
from datetime import datetime, timezone
import re
import unicodedata

blog_bp = Blueprint('blog', __name__)


#  YARDIMCI FONKSİYONLAR 

def _pdr_required(current_user_id: int):
    """
    Kullanıcının PDR uzmanı veya admin olup olmadığını kontrol eder.
    PDR değilse (403, hata mesajı) döndürür; geçerliyse None döndürür.
    """
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 403
        
    user_role = getattr(user.role, 'value', user.role)
    if user_role not in (UserRole.pdr_uzmani.value, UserRole.admin.value, "pdr_uzmani", "admin"):
        return jsonify({"error": "Bu işlem yalnızca PDR uzmanları tarafından gerçekleştirilebilir."}), 403
    return None


def _generate_slug(title: str) -> str:
    """
    Başlıktan URL dostu benzersiz bir slug üretir.
    Türkçe karakterleri ASCII karşılıklarıyla değiştirir.
    """
    tr_map = str.maketrans("çğıiöşüÇĞİIÖŞÜ", "cgiiosuCGIIOSU")
    slug = title.translate(tr_map)
    # Normalize & küçüt
    slug = unicodedata.normalize("NFKD", slug)
    slug = slug.encode("ascii", "ignore").decode("ascii")
    slug = slug.lower()
    slug = re.sub(r"[^a-z0-9]+", "-", slug).strip("-")

    # Benzersizlik: aynı slug varsa -2, -3 … ekle
    base = slug
    counter = 1
    while BlogPost.query.filter_by(slug=slug).first():
        counter += 1
        slug = f"{base}-{counter}"

    return slug


def _serialize_post(post: BlogPost) -> dict:
    """BlogPost nesnesini JSON uyumlu dict'e dönüştürür."""
    return {
        "id": post.id,
        "title": post.title,
        "slug": post.slug,
        "content": post.content,
        "category": post.category,
        "is_published": post.is_published,
        "published_at": post.published_at.isoformat() if post.published_at else None,
        "created_at": post.created_at.isoformat() if post.created_at else None,
        "author_id": post.author_id,
    }


#  ENDPOINT'LER 

@blog_bp.route('/posts', methods=['GET'])
@jwt_required()
def list_blog_posts():
    """
    Yayınlanmış blog yazılarını listeler.

    Herkes (öğrenci dahil) erişebilir — yalnızca is_published=True olanlar döner.
    Opsiyonel query param:
      - category: kategori adına göre filtrele (string, büyük/küçük harf duyarsız)
      - page: sayfa numarası (varsayılan 1)
      - per_page: sayfa başına kayıt (varsayılan 10, max 50)
    """
    category_filter = request.args.get('category', type=str)
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 10, type=int), 50)

    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)
    user_role = getattr(user.role, 'value', user.role) if user else None

    # PDR Uzmanı veya Admin ise kendi taslaklarını da görebilsin
    if user_role in (UserRole.pdr_uzmani.value, UserRole.admin.value, "pdr_uzmani", "admin"):
        query = BlogPost.query.filter(
            db.and_(
                BlogPost.is_deleted == False,
                db.or_(
                    BlogPost.is_published == True,
                    BlogPost.author_id == current_user_id
                )
            )
        )
    else:
        query = BlogPost.query.filter_by(is_published=True, is_deleted=False)

    if category_filter:
        query = query.filter(BlogPost.category.ilike(category_filter))

    query = query.order_by(BlogPost.published_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    items = []
    for post in paginated.items:
        items.append({
            "id": post.id,
            "title": post.title,
            "slug": post.slug,
            "category": post.category,
            "author_label": "PDR Uzmanı",
            "is_published": post.is_published,
            "published_at": post.published_at.isoformat() if post.published_at else None,
        })

    return jsonify({
        "items": items,
        "total": paginated.total,
        "pages": paginated.pages,
        "current_page": paginated.page,
        "per_page": paginated.per_page,
    }), 200


@blog_bp.route('/posts/<int:post_id>', methods=['GET'])
@jwt_required()
def get_blog_post(post_id):
    """
    Tek bir blog yazısının tam içeriğini döndürür.

    - Yayınlanmış yazılar herkes tarafından görülebilir.
    - Taslak (is_published=False) yazılar yalnızca yazarı tarafından görülebilir.
    """
    current_user_id = int(get_jwt_identity())

    post = BlogPost.query.get(post_id)
    if not post or post.is_deleted:
        return jsonify({"error": "Blog yazısı bulunamadı."}), 404

    # Taslaksa yalnızca yazar görebilir
    if not post.is_published and post.author_id != current_user_id:
        return jsonify({"error": "Bu yazıya erişim yetkiniz yok."}), 403

    return jsonify({
        "id": post.id,
        "title": post.title,
        "slug": post.slug,
        "content": post.content,
        "category": post.category,
        "author_label": "PDR Uzmanı",
        "is_published": post.is_published,
        "published_at": post.published_at.isoformat() if post.published_at else None,
        "created_at": post.created_at.isoformat() if post.created_at else None,
    }), 200


@blog_bp.route('/posts', methods=['POST'])
@jwt_required()
def create_blog_post():
    """
    Yeni bir blog yazısı oluşturur.

    Yalnızca PDR uzmanı veya admin erişebilir.
    Zorunlu alanlar: title, content, category
    Opsiyonel alan: is_published (varsayılan: false → taslak)

    Slug başlıktan otomatik üretilir.
    """
    current_user_id = int(get_jwt_identity())

    # Rol kontrolü
    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    data = request.get_json() or {}

    # --- Zorunlu alan: title ---
    title = data.get('title', '').strip()
    if not title:
        return jsonify({"error": "Başlık zorunludur."}), 400
    if len(title) > 200:
        return jsonify({"error": "Başlık en fazla 200 karakter olabilir."}), 400

    # --- Zorunlu alan: content ---
    content = data.get('content', '').strip()
    if not content:
        return jsonify({"error": "İçerik zorunludur."}), 400

    # --- Zorunlu alan: category ---
    category = data.get('category', '').strip()
    if not category:
        return jsonify({"error": "Kategori zorunludur."}), 400
    if len(category) > 100:
        return jsonify({"error": "Kategori en fazla 100 karakter olabilir."}), 400

    # --- Opsiyonel: is_published ---
    is_published = bool(data.get('is_published', False))
    published_at = datetime.now(timezone.utc) if is_published else None

    # Slug otomatik üret
    slug = _generate_slug(title)

    new_post = BlogPost(
        author_id=current_user_id,
        title=title,
        slug=slug,
        content=content,
        category=category,
        is_published=is_published,
        published_at=published_at,
    )
    db.session.add(new_post)
    db.session.commit()

    return jsonify({
        "message": "Blog yazısı başarıyla oluşturuldu.",
        "post": _serialize_post(new_post)
    }), 201


@blog_bp.route('/posts/<int:post_id>', methods=['PUT'])
@jwt_required()
def update_blog_post(post_id):
    """
    Mevcut bir blog yazısını düzenler.

    Yalnızca yazının sahibi PDR uzmanı düzenleyebilir.
    Güncelleme alanları: title, content, category, is_published
    Başlık değişirse slug yeniden oluşturulur.
    """
    current_user_id = int(get_jwt_identity())

    # Rol kontrolü
    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    post = BlogPost.query.get(post_id)
    if not post or post.is_deleted:
        return jsonify({"error": "Blog yazısı bulunamadı."}), 404

    # Sahiplik kontrolü: yalnızca kendi yazısını düzenleyebilir
    if post.author_id != current_user_id:
        return jsonify({"error": "Bu yazıyı düzenleme yetkiniz yok."}), 403

    data = request.get_json() or {}

    # --- title ---
    if 'title' in data:
        title = data['title'].strip()
        if not title:
            return jsonify({"error": "Başlık boş olamaz."}), 400
        if len(title) > 200:
            return jsonify({"error": "Başlık en fazla 200 karakter olabilir."}), 400
        # Başlık değişmişse slug yenile
        if title != post.title:
            post.slug = _generate_slug(title)
        post.title = title

    # --- content ---
    if 'content' in data:
        content = data['content'].strip()
        if not content:
            return jsonify({"error": "İçerik boş olamaz."}), 400
        post.content = content

    # --- category ---
    if 'category' in data:
        category = data['category'].strip()
        if not category:
            return jsonify({"error": "Kategori boş olamaz."}), 400
        if len(category) > 100:
            return jsonify({"error": "Kategori en fazla 100 karakter olabilir."}), 400
        post.category = category

    # --- is_published (yayınla / taslağa çek) ---
    if 'is_published' in data:
        will_publish = bool(data['is_published'])
        if will_publish and not post.is_published:
            # Yeni yayınlanıyorsa published_at ayarla
            post.published_at = datetime.now(timezone.utc)
        elif not will_publish:
            post.published_at = None
        post.is_published = will_publish

    db.session.commit()

    return jsonify({
        "message": "Blog yazısı başarıyla güncellendi.",
        "post": _serialize_post(post)
    }), 200


@blog_bp.route('/posts/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_blog_post(post_id):
    """
    Bir blog yazısını kalıcı olarak siler.

    Yalnızca yazının sahibi PDR uzmanı silebilir.
    """
    current_user_id = int(get_jwt_identity())

    # Rol kontrolü
    error_response = _pdr_required(current_user_id)
    if error_response:
        return error_response

    post = BlogPost.query.get(post_id)
    if not post or post.is_deleted:
        return jsonify({"error": "Blog yazısı bulunamadı."}), 404

    # Sahiplik kontrolü
    if post.author_id != current_user_id:
        return jsonify({"error": "Bu yazıyı silme yetkiniz yok."}), 403

    post.is_deleted = True
    db.session.commit()

    return jsonify({"message": "Blog yazısı başarıyla silindi."}), 200

