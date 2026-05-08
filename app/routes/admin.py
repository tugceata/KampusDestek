# admin.py içindeki reveal_identity fonksiyonunu şu şekilde değiştir:

@admin_bp.route('/reveal/<int:post_id>', methods=['POST'])
@jwt_required()
def reveal_identity(post_id):
    """Ciddi vakalarda adminin doğrudan öğrenci kimliğine erişmesini sağlar."""
    current_user_id = int(get_jwt_identity())
    error_response = _admin_required(current_user_id)
    if error_response: return error_response

    data = request.get_json()
    reason = data.get('reason', '')
    comment_id = data.get('comment_id') # 💡 YENİ: Yorum ID desteği eklendi
    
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