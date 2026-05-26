from flask import Blueprint, jsonify
from app.models import User
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

user_bp = Blueprint('user_bp', __name__)

# GET /api/users/<id>
@user_bp.route("/<int:target_id>", methods=["GET"])
@jwt_required()
def get_user_profile(target_id):
    # İsteği atan kişinin (viewer) JWT token bilgilerini alıyoruz
    viewer_user_id = int(get_jwt_identity())
    viewer_jwt = get_jwt()
    viewer_role = viewer_jwt.get("role", "ogrenci")
    
    # İsteği atan kullanıcı nesnesini bul
    viewer_user = User.query.get(viewer_user_id)
    
    # Bakılmak istenen profili bul
    target_user = User.query.get(target_id)
    if not target_user:
        return jsonify({"error": "Kullanıcı bulunamadı."}), 404
        
    # Her zaman dönmesi garanti olan genel veriler (Email kesinlikle YASAK!)
    response_data = {
        "anonymous_name": target_user.anonymous_profile.anonymous_name if target_user.anonymous_profile else None,
        "department": target_user.department
    }
    
    # Sınıf (grade) bilgisini gösterme kuralları:
    # Eğer bakan kişi profiline baktığı kişiyse, pdr uzmanıysa ya da adminse -> Sınıf bilgisi döner
    is_self = viewer_user and (viewer_user.id == target_user.id)
    
    if is_self or viewer_role in ["pdr_uzmani", "admin"]:
        response_data["grade"] = target_user.grade
        
    return jsonify(response_data), 200
