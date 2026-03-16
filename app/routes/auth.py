from flask import Blueprint

auth_bp = Blueprint('auth_bp', __name__)

# Örnek route
@auth_bp.route("/test")
def test():
    return {"message": "Auth route çalışıyor!"}