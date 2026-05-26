"""
KampusDestek Backend
====================
Flask + SQLAlchemy + PostgreSQL

Çalıştırmak için:
1. PostgreSQL'de 'kampusdestek' veritabanı oluşturun
2. .env dosyasını doldurun
3. pip install -r requirements.txt
4. python run.py  (tablolar otomatik oluşturulur)
"""
from app import create_app, db
from app.models import seed_motivation_messages

# Uygulamayı oluştur (blueprint'ler create_app() içinde zaten register edilir)
app = create_app()

# Ana sayfa
@app.route("/")
def index():
    return {"message": "KampusDestek API çalışıyor!", "version": "1.0.0"}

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
                "name": "4-4-4 Nefes Tekniği",
                "steps": ["4 saniye nefes al", "4 saniye tut", "4 saniye nefes ver"],
            },
            "grounding": {
                "name": "5-4-3-2-1 Topraklama",
                "steps": [
                    {"count": 5, "sense": "gör", "desc": "Etrafında gördüğü 5 şey"},
                    {"count": 4, "sense": "dokun", "desc": "Dokunabildiği 4 şey"},
                    {"count": 3, "sense": "duy", "desc": "Duyduğu 3 ses"},
                    {"count": 2, "sense": "kokla", "desc": "Koklayabildiği 2 şey"},
                    {"count": 1, "sense": "tat", "desc": "Tattığı 1 şey"},
                ],
            },
        },
        "disclaimer": "Bu sayfa profesyonel destek yerine geçmez. Acil durumlarda 182'yi arayın.",
    }

if __name__ == "__main__":
    with app.app_context():
        # Önce migration'ları uygula (yeni enum değerleri, tablo değişiklikleri vb.)
        from flask_migrate import upgrade as _upgrade
        try:
            _upgrade()
            print("Migration'lar başarıyla uygulandı.")
        except Exception as e:
            print("Migration hatası (ilk kurulumda normal olabilir):", e)

        # Tablolar yoksa oluştur ve başlangıç verilerini yükle
        db.create_all()
        try:
            seed_motivation_messages()
            print("Veritabanı tabloları oluşturuldu ve başlangıç verileri yüklendi.")
        except Exception as e:
            print("Seed hatası:", e)

    print("=" * 50)
    print("  KampusDestek API Başlatılıyor...")
    print("  http://localhost:5000")
    print("=" * 50)
    app.run(host="0.0.0.0", debug=True, port=5000)