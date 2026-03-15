"""
KampusDestek Backend
====================
Flask + SQLAlchemy + PostgreSQL

Calistirmak icin:
1. PostgreSQL'de 'kampusdestek' veritabani olusturun
2. .env dosyasini doldurun
3. pip install -r requirements.txt
4. python app.py (tablolar otomatik olusturulur)
"""

from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os
from datetime import timedelta
from models import db, seed_motivation_messages

# .env dosyasini yukle
load_dotenv()

# Flask uygulamasi
app = Flask(__name__)

# Konfigurasyonlar
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/kampusdestek")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "dev-secret-key")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=24)

# CORS - React frontend'den gelen istekleri kabul et
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Veritabani ve JWT baslat
db.init_app(app)
jwt = JWTManager(app)

# Blueprint'leri kaydet
from routes.auth import auth_bp
from routes.mood import mood_bp
from routes.forum import forum_bp
from routes.blog import blog_bp
from routes.pdr import pdr_bp
from routes.admin import admin_bp

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(mood_bp, url_prefix="/api/mood")
app.register_blueprint(forum_bp, url_prefix="/api/forum")
app.register_blueprint(blog_bp, url_prefix="/api/blog")
app.register_blueprint(pdr_bp, url_prefix="/api/pdr")
app.register_blueprint(admin_bp, url_prefix="/api/admin")


# Ana sayfa
@app.route("/")
def index():
    return {"message": "KampusDestek API calisiyor!", "version": "1.0.0"}


# Acil destek bilgileri (auth gerekmez)
@app.route("/api/emergency/info")
def emergency_info():
    return {
        "crisis_lines": [
            {"name": "182 ALO Sosyal Destek", "phone": "182", "hours": "7/24"},
            {"name": "Arel PDR Birimi", "phone": "0212 867 25 00", "hours": "Mesai saatleri"},
        ],
        "techniques": {
            "breathing": {
                "name": "4-4-4 Nefes Teknigi",
                "steps": ["4 saniye nefes al", "4 saniye tut", "4 saniye nefes ver"],
            },
            "grounding": {
                "name": "5-4-3-2-1 Topraklama",
                "steps": [
                    {"count": 5, "sense": "gor", "desc": "Etrafinda gordugu 5 sey"},
                    {"count": 4, "sense": "dokun", "desc": "Dokunabildigi 4 sey"},
                    {"count": 3, "sense": "duy", "desc": "Duydugu 3 ses"},
                    {"count": 2, "sense": "kokla", "desc": "Koklayabildigi 2 sey"},
                    {"count": 1, "sense": "tat", "desc": "Tattigi 1 sey"},
                ],
            },
        },
        "disclaimer": "Bu sayfa profesyonel destek yerine gecmez. Acil durumlarda 182'yi arayin.",
    }


# Veritabani tablolarini olustur ve baslangic verilerini yukle
with app.app_context():
    db.create_all()
    seed_motivation_messages()
    print("Veritabani tablolari olusturuldu ve baslangic verileri yuklendi.")


if __name__ == "__main__":
    print("=" * 50)
    print("  KampusDestek API Baslatiliyor...")
    print("  http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, port=5000)