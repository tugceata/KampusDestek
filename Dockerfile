# Temel Python imajı
FROM python:3.10-slim

# Çalışma dizinini ayarla
WORKDIR /app

# Sadece requirements.txt dosyasını kopyalayarak bağımlılıkları yükle (Önbellek optimizasyonu)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Projenin kalan tüm dosyalarını kopyala
COPY . .

# Entrypoint scriptini çalıştırılabilir yap
RUN chmod +x entrypoint.sh

# Flask'ın çalışacağı port
EXPOSE 5000

# Migration'ları uygula, sonra uygulamayı başlat
CMD ["bash", "entrypoint.sh"]
