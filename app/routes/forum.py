from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, ForumPost, ForumVote, User

forum_bp = Blueprint('forum', __name__)

@forum_bp.route('/posts', methods=['GET'])
@jwt_required()
def get_posts():
    """
    Tüm forum postlarını getirir.
    Varsayılan sıralama: En çok oy alan (upvote_count) üstte, sonra en yeni.
    """
    current_user_id = get_jwt_identity()
    
    # is_hidden=False olan postları upvote_count'a göre çoktan aza doğru sırala
    posts = ForumPost.query.filter_by(is_hidden=False).order_by(
        ForumPost.upvote_count.desc(),
        ForumPost.created_at.desc()
    ).all()
    
    # Kullanıcının hangi postlara upvote attığını bul (frontend'de butonu seçili göstermek için)
    user_votes = ForumVote.query.filter_by(user_id=current_user_id).all()
    upvoted_post_ids = [vote.post_id for vote in user_votes]
    
    # Tüm sonuçları formatla
    results = []
    for post in posts:
        results.append({
            "id": post.id,
            "user_id": post.user_id,
            "category": post.category.value if post.category else None,
            "content": post.content,
            "upvote_count": post.upvote_count,
            "comment_count": post.comment_count,
            "created_at": post.created_at.isoformat() if post.created_at else None,
            "is_upvoted_by_user": post.id in upvoted_post_ids
        })
        
    return jsonify(results), 200


@forum_bp.route('/posts/<int:post_id>/upvote', methods=['POST'])
@jwt_required()
def toggle_upvote(post_id):
    """
    Belirtilen post için upvote işlemini toggle (aç/kapat) yapar.
    Kullanıcı daha önce oy vermişse oyu geri alır, vermemişse oy ekler.
    """
    current_user_id = get_jwt_identity()
    
    post = ForumPost.query.get(post_id)
    if not post:
        return jsonify({"error": "Post not found"}), 404
        
    if post.is_hidden:
        return jsonify({"error": "This post is hidden"}), 403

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
            "message": "Upvote removed", 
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
            "message": "Upvote added", 
            "upvoted": True,
            "upvote_count": post.upvote_count
        }), 200
