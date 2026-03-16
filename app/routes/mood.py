from flask import Blueprint, request, jsonify

mood_bp = Blueprint("mood_bp", __name__)

# Örnek route
@mood_bp.route("/ping")
def ping():
    return {"pong": True}
    #şimdilik sadece blueprintler var ileride endpointler eklendiğinde auth ve mood güncellenecek