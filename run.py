"""
KampusDestek Backend
====================
Flask + SQLAlchemy + PostgreSQL

Calistirmak icin:
1. PostgreSQL'de 'kampusdestek' veritabani olusturun
2. .env dosyasini doldurun
3. pip install -r requirements.txt
4. python run.py  (tablolar otomatik olusturulur)
"""
from app import create_app, db
from app.models import seed_motivation_messages

# Uygulamayı oluştur (blueprint'ler create_app() içinde zaten register edilir)
app = create_app()

# Ana sayfa
@app.route("/")
def index():
    return {"message": "KampusDestek API calisiyor!", "version": "1.0.0"}

# Acil destek endpointi (auth gerekmez)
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

if __name__ == "__main__":
    with app.app_context():
        # Tabloları oluştur ve seed verilerini yükle
        db.create_all()
        try:
            seed_motivation_messages()
            print("Veritabani tablolari olusturuldu ve baslangic verileri yuklendi.")
        except Exception as e:
            print("Seed hatasi:", e)

    print("=" * 50)
    print("  KampusDestek API Baslatiliyor...")
    print("  http://localhost:5000")
    print("=" * 50)
    app.run(host="0.0.0.0", debug=True, port=5000)