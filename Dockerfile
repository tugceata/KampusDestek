# Temel Python imajı
FROM python:3.10-slim

# Çalışma dizinini ayarla
WORKDIR /app

# Sadece requirements.txt dosyasını kopyalayarak bağımlılıkları yükle (Önbellek optimizasyonu)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Projenin kalan tüm dosyalarını kopyala
COPY . .

# Flask'ın çalışacağı port
EXPOSE 5000

# Uygulamayı başlat
CMD ["python", "run.py"]
