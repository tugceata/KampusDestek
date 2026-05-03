#!/bin/bash
# Veritabanı migration'larını otomatik uygula, sonra uygulamayı başlat
echo "Migration'lar uygulanıyor..."
flask db upgrade
echo "Uygulama başlatılıyor..."
exec python run.py
