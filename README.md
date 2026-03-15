# KampusDestek Backend

Flask + SQLAlchemy + PostgreSQL backend API

## Kurulum

### 1. PostgreSQL Veritabani

```bash
# PostgreSQL'de veritabani olustur
createdb kampusdestek
```

### 2. Python Bagimliliklari

```bash
pip install -r requirements.txt
```

### 3. Ortam Degiskenleri

```bash
cp .env.example .env
# .env dosyasini kendi bilgilerinize gore duzenleyin
```

### 4. Calistirma

```bash
python app.py
```

Tablolar ve baslangic verileri (30 motivasyon mesaji) otomatik olusturulur.
API http://localhost:5000 adresinde calisir.

## API Endpoint'leri

| Metot  | Endpoint                        | Aciklama                  | Auth |
|--------|---------------------------------|---------------------------|------|
| POST   | /api/auth/register              | Kayit                     | -    |
| POST   | /api/auth/login                 | Giris                     | -    |
| GET    | /api/auth/me                    | Kullanici bilgisi         | JWT  |
| POST   | /api/mood                       | Mood kaydet               | JWT  |
| GET    | /api/mood/weekly                | Haftalik mood             | JWT  |
| GET    | /api/mood/alert                 | 7+ gun uyari kontrolu    | JWT  |
| GET    | /api/forum/posts                | Postlari listele          | -    |
| POST   | /api/forum/posts                | Yeni post                 | JWT  |
| GET    | /api/forum/posts/:id            | Post detay + yorumlar     | -    |
| POST   | /api/forum/posts/:id/upvote     | Upvote ver/geri al        | JWT  |
| POST   | /api/forum/posts/:id/report     | Post bildir               | JWT  |
| POST   | /api/forum/posts/:id/comments   | Yorum ekle                | JWT  |
| GET    | /api/blog/posts                 | Blog listele              | -    |
| GET    | /api/blog/posts/:id             | Blog detay                | -    |
| POST   | /api/blog/posts                 | Blog olustur              | PDR  |
| PUT    | /api/blog/posts/:id             | Blog guncelle             | PDR  |
| DELETE | /api/blog/posts/:id             | Blog sil                  | PDR  |
| GET    | /api/pdr/motivation/today       | Gunun motivasyon mesaji   | JWT  |
| GET    | /api/pdr/stats                  | PDR istatistikleri        | PDR  |
| GET    | /api/pdr/motivation             | Mesajlari listele         | PDR  |
| POST   | /api/pdr/motivation             | Mesaj ekle                | PDR  |
| PUT    | /api/pdr/motivation/:id         | Mesaj guncelle            | PDR  |
| DELETE | /api/pdr/motivation/:id         | Mesaj sil                 | PDR  |
| GET    | /api/admin/reports              | Sikayet listesi           | Admin|
| POST   | /api/admin/reports/:id/approve  | Icerigi onayla            | Admin|
| DELETE | /api/admin/reports/:id          | Icerigi sil               | Admin|
| POST   | /api/admin/warnings             | Uyari ver                 | Admin|
| GET    | /api/admin/stats                | Sistem istatistikleri     | Admin|
| GET    | /api/emergency/info             | Acil destek bilgileri     | -    |

## Proje Yapisi

```
kampusdestek-backend/
  app.py              # Ana Flask uygulamasi + konfigurasyon
  models.py           # SQLAlchemy ORM modelleri + baslangic verileri
  requirements.txt    # Python bagimliliklari
  .env.example        # Ortam degiskenleri sablonu
  routes/
    auth.py           # Kayit, giris, kullanici bilgisi
    mood.py           # Mood kaydetme, haftalik grafik, uyari
    forum.py          # Post, yorum, upvote, sikayet
    blog.py           # Blog CRUD
    pdr.py            # PDR paneli, motivasyon yonetimi
    admin.py          # Moderasyon, uyari, istatistik
```

## Modeller (models.py)

| Model              | Tablo               | Aciklama                        |
|--------------------|---------------------|---------------------------------|
| AuthUser           | auth_users          | E-posta ve sifre (giris icin)   |
| User               | users               | Rol, bolum, sinif bilgileri     |
| AnonymousProfile   | anonymous_profiles  | Anonim isim, motivasyon indexi  |
| MoodEntry          | mood_entries        | Gunluk ruh hali kayitlari      |
| CrisisAlert        | crisis_alerts       | 7+ gun olumsuz mood uyarilari  |
| ForumPost          | forum_posts         | Forum paylasimlari              |
| ForumComment       | forum_comments      | Forum yorumlari                 |
| ForumVote          | forum_votes         | Upvote kayitlari                |
| Report             | reports             | Icerik sikayetleri              |
| BlogPost           | blog_posts          | PDR blog yazilari               |
| MotivationMessage  | motivation_messages | Gunluk motivasyon mesajlari     |
| Warning            | warnings            | Admin uyarilari                 |
