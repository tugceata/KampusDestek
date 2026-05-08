# pdr.py içindeki create_identity_request fonksiyonunu şu şekilde değiştir:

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

    # 💡 DÜZELTME: Artık "Ben daha önce talep açtım mı?" diye değil,
    # "Bu içerik için sistemde herhangi bir açık talep var mı?" diye bakıyoruz.
    if comment_id:
        existing_request = IdentityRequest.query.filter_by(comment_id=comment_id).first()
    else:
        existing_request = IdentityRequest.query.filter_by(post_id=post_id, comment_id=None).first()

    if existing_request and getattr(existing_request.status, 'value', existing_request.status) != 'reddedildi':
        return jsonify({"error": "Bu içerik için zaten sistemde aktif veya onaylanmış bir kimlik talebi bulunuyor."}), 400

    new_request = IdentityRequest(
        requested_by=current_user_id,
        post_id=post_id,
        comment_id=comment_id,
        reason=reason.strip()
    )

    db.session.add(new_request)
    db.session.commit()
    return jsonify({"message": "Kimlik talebiniz admin onayına sunuldu."}), 201