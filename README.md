# 💜 KampüsDestek

**Üniversite PDR, Ruh Sağlığı ve Akran Dayanışma Platformu**

KampüsDestek, üniversite öğrencilerinin ruh sağlığını desteklemek amacıyla geliştirilen anonim bir akran dayanışma platformudur. Öğrenciler günlük ruh hallerini takip edebilir, anonim olarak deneyimlerini paylaşabilir, kriz anlarında profesyonel destek kaynaklarına erişebilir ve PDR birimi tarafından hazırlanan içerikleri okuyabilir.

> **Ders:** Yazılım Gereksinim Analizi & Yazılımda Çevik Yaklaşımlar  
> **Öğretim Üyesi:** Dr. Öğr. Üyesi Sibel BİRTANE AKAR  
> **Üniversite:** İstanbul Arel Üniversitesi — Bilgisayar Mühendisliği  
> **Paydaş:** Arel Üniversitesi PDR Birimi — Yeliz Arda

---

## Ekip

| Ad Soyad | Rol | Sorumluluk |
|----------|-----|------------|
| Tuğçe Ata | Scrum Master | Sprint yönetimi, Jira takibi |
| Sinem Karaaslan | Product Owner | Backlog yönetimi, kabul kriterleri, paydaş iletişimi, API review & test, kod destek |
| Şüheda Nur Gül | Backend Developer | Flask API, PostgreSQL, JWT kimlik doğrulama |
| Burç Perçin | Frontend Developer | React/TypeScript, Tailwind CSS, sayfa geliştirme |
| Şevval Yıldız | Test & Tasarım | UML diyagramları, test senaryoları, manuel test |

---

## Teknoloji Stack

| Katman | Teknoloji |
|--------|-----------|
| **Frontend** | React, TypeScript, Tailwind CSS, Recharts, Framer Motion |
| **Backend** | Python Flask, SQLAlchemy ORM, Flask-JWT-Extended, Flask-Migrate |
| **Veritabanı** | PostgreSQL |
| **Kimlik Doğrulama** | JWT (JSON Web Token) + bcrypt şifre hashleme |
| **Proje Yönetimi** | Jira (Scrum), GitHub |
| **Tasarım** | Lovable (prototip), Draw.io (UML diyagramları) |
| **Test** | Postman (API test), Manuel test senaryoları |

---

##  Proje Yapısı

```
KampusDestek/
├── KampusDestek/                    # Backend (Flask)
│   ├── app/
│   │   ├── __init__.py              # App factory, blueprint kayıtları
│   │   ├── config.py                # Veritabanı ve JWT yapılandırması
│   │   ├── models.py                # SQLAlchemy ORM modelleri (14 tablo)
│   │   ├── routes/
│   │   │   ├── auth.py              # Kayıt, giriş, profil, uyarılar
│   │   │   ├── mood.py              # Mood kaydet, haftalık, alert
│   │   │   ├── forum.py             # Post CRUD, upvote, yorum, şikayet
│   │   │   ├── blog.py              # PDR blog yazıları CRUD
│   │   │   ├── motivation.py        # Motivasyon mesajları
│   │   │   ├── pdr.py               # PDR paneli, istatistik, kimlik talep
│   │   │   ├── admin.py             # Admin moderasyon, PDR oluşturma, ban
│   │   │   ├── quiz.py              # Kişilik testleri
│   │   │   ├── user.py              # Kullanıcı profil
│   │   │   └── user_features.py     # Rozet, avatar özellikleri
│   │   └── services/                # İş mantığı servisleri
│   ├── migrations/                  # Alembic migration dosyaları
│   ├── postman/                     # Postman test koleksiyonları
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── requirements.txt
│   └── run.py                       # Uygulama başlatıcı
├── ReactPdr/                        # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Index.tsx            # Landing page
│   │   │   ├── LoginPage.tsx        # Giriş
│   │   │   ├── RegisterPage.tsx     # Kayıt
│   │   │   ├── VerifyEmailPage.tsx  # Email doğrulama
│   │   │   ├── QuizListPage.tsx     # Test listesi
│   │   │   ├── QuizPage.tsx         # Test çözme
│   │   │   └── dashboard/
│   │   │       ├── ogrenci_dashboard/
│   │   │       │   ├── DashboardHome.tsx   # Ana sayfa + mood tracker
│   │   │       │   ├── ForumPage.tsx       # Anonim forum
│   │   │       │   ├── BlogPage.tsx        # Blog yazıları
│   │   │       │   ├── EmergencyPage.tsx   # Acil destek
│   │   │       │   └── ProfilePage.tsx     # Profil + rozetler
│   │   │       ├── PDR_dashboard/
│   │   │       │   ├── PdrDashboard.tsx    # PDR ana panel
│   │   │       │   ├── PdrBlogManager.tsx  # Blog yönetimi
│   │   │       │   └── PdrMotivationManager.tsx
│   │   │       ├── admin_dashboard/
│   │   │       │   └── AdminDashboard.tsx  # Admin panel
│   │   │       └── ContactPage.tsx         # İletişim
│   │   ├── components/              # Ortak UI bileşenleri
│   │   ├── hooks/                   # Custom React hook'ları
│   │   ├── config/                  # API yapılandırması
│   │   └── lib/                     # Yardımcı fonksiyonlar
│   ├── public/
│   │   ├── avatars/                 # Avatar görselleri
│   │   └── badges/                  # Rozet görselleri
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

---

## Veritabanı Şeması

### Tablolar (14 tablo)

| Tablo | Açıklama |
|-------|----------|
| `auth_users` | Giriş bilgileri (email, şifre hash) |
| `users` | Kullanıcı profili (rol, bölüm, sınıf, ban durumu) |
| `anonymous_profiles` | Anonim profil (otomatik atanan isim) |
| `mood_entries` | Günlük ruh hali kayıtları (1-5, not) |
| `crisis_alerts` | 7+ gün olumsuz mood uyarıları |
| `forum_posts` | Forum paylaşımları (kategori, upvote, yorum sayısı) |
| `forum_comments` | Forum yorumları |
| `forum_votes` | Forum upvote kayıtları |
| `reports` | İçerik şikayetleri (küfür, spam, zararlı tavsiye) |
| `blog_posts` | PDR blog yazıları (başlık, slug, taslak/yayın) |
| `motivation_messages` | 30 motivasyon mesajı (dinamik elle pdr düzenleyebilir) |
| `warnings` | Admin uyarıları |
| `identity_requests` | PDR kimlik talepleri (beklemede/onaylandı/reddedildi) |
| `admin_access_logs` | Admin kimlik erişim logları |

### Üç Katmanlı Anonimlik Mimarisi

```
auth_users (email, şifre)
    ↓ bire-bir
users (rol, bölüm, sınıf)
    ↓ bire-bir
anonymous_profiles (Kullanici_XXXXX)
```

Bu yapı sayesinde `auth_users` tablosuna erişen biri bile kimliği forum postlarına bağlayamaz.

### ENUM Tipleri

- **UserRole:** `ogrenci`, `pdr_uzmani`, `admin`
- **ForumCategory:** `sinav_stresi`, `kariyer_kaygisi`, `akademik_destek`, `uyum`, `motivasyon`, `iliskiler`
- **ReportCategory:** `kufur`, `spam`, `zararli_tavsiye`
- **IdentityRequestStatus:** `beklemede`, `onaylandi`, `reddedildi`

---

## API Endpoint'leri

### Kimlik Doğrulama (`/api/auth`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| POST | `/register` | Öğrenci kaydı (@istanbularel.edu.tr) | ❌ |
| POST | `/login` | Giriş, JWT token döner | ❌ |
| GET | `/me` | Mevcut kullanıcı bilgisi | ✅ |
| GET | `/test` | API canlılık kontrolü | ❌ |

### Mood Tracker (`/api/mood`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| POST | `/` | Günlük mood kaydet/güncelle (1-5) | ✅ |
| GET | `/weekly` | Son 7 günün mood verisi (grafik) | ✅ |
| GET | `/alert` | 7+ gün olumsuz mood uyarı kontrolü | ✅ |
| GET | `/test` | API canlılık kontrolü | ❌ |

### Anonim Forum (`/api/forum`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| GET | `/posts` | Post listele (filtre, arama, sıralama, sayfalama) | ✅ |
| POST | `/posts` | Yeni post oluştur | ✅ |
| GET | `/posts/:id` | Post detay + yorumlar | ✅ |
| DELETE | `/posts/:id` | Kendi postunu kaldır (soft delete) | ✅ |
| POST | `/posts/:id/upvote` | Upvote toggle (ver/geri al) | ✅ |
| POST | `/posts/:id/comments` | Yorum ekle | ✅ |
| POST | `/posts/:id/report` | Şikayet bildir | ✅ |

### Blog (`/api/blog`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| GET | `/posts` | Blog listele (kategori filtresi) | ✅ |
| GET | `/posts/:id` | Blog detay | ✅ |
| POST | `/posts` | Blog oluştur (PDR only) | ✅ PDR |
| PUT | `/posts/:id` | Blog güncelle (PDR only) | ✅ PDR |
| DELETE | `/posts/:id` | Blog sil (PDR only) | ✅ PDR |

### Motivasyon (`/api/motivation`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| GET | `/today` | Günün motivasyon mesajı | ✅ |
| GET | `/` | Tüm mesajları listele (PDR) | ✅ PDR |
| POST | `/` | Yeni mesaj ekle (PDR) | ✅ PDR |
| PUT | `/:id` | Mesaj güncelle (PDR) | ✅ PDR |
| DELETE | `/:id` | Mesaj sil (PDR) | ✅ PDR |

### PDR Paneli (`/api/pdr`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| GET | `/stats` | Anonim istatistikler | ✅ PDR |
| POST | `/identity-request` | Kimlik talep et (admin onayı gerekir) | ✅ PDR |

### Admin Paneli (`/api/admin`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| POST | `/create-pdr` | PDR uzmanı hesabı oluştur | ✅ Admin |
| GET | `/pdr-users` | PDR uzmanlarını listele | ✅ Admin |
| GET | `/reports` | Şikayet edilen postlar | ✅ Admin |
| POST | `/reports/:id/approve` | Gizlemeyi kaldır | ✅ Admin |
| DELETE | `/reports/:id` | Kalıcı sil | ✅ Admin |
| POST | `/reveal/:post_id` | Kimlik erişim (loglanır, sebep zorunlu) | ✅ Admin |
| GET | `/identity-requests` | PDR kimlik taleplerini listele | ✅ Admin |
| POST | `/identity-requests/:id/review` | Talebi onayla/reddet | ✅ Admin |
| POST | `/users/:id/warn` | Uyarı ver (3+ otomatik ban) | ✅ Admin |
| POST | `/users/:id/ban` | Banla/ban kaldır | ✅ Admin |
| GET | `/stats` | Sistem istatistikleri | ✅ Admin |

### Kişilik Testleri (`/api/quiz`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| GET | `/list` | Mevcut testleri listele | ❌ |
| GET | `/:quiz_id` | Test sorularını getir | ❌ |
| POST | `/:quiz_id/submit` | Cevapları gönder, sonuç al | ❌ (opsiyonel) |

### Acil Destek (`/api/emergency`)

| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| GET | `/info` | Kriz hatları + nefes/grounding adımları | ❌ |

---

## Kurulum

### Gereksinimler

- Python 3.10+
- PostgreSQL 14+
- Node.js 18+ (frontend için)
- Git

### Projeyi Klonla

```bash
git clone https://github.com/tugceata/KampusDestek.git
cd KampusDestek
```

### Backend Kurulumu

```bash
cd KampusDestek
pip install -r requirements.txt
cp .env.example .env
# .env dosyasını kendi bilgilerinle doldur
python run.py
```

Uygulama `http://localhost:5000` adresinde çalışacaktır.

### Frontend Kurulumu

```bash
# Yeni terminal aç
cd ReactPdr
npm install
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışacaktır.

### Docker ile Kurulum (Opsiyonel)

```bash
docker compose up --build
```

### Test Hesapları

| Rol | Email | Şifre | Nasıl Oluşturulur |
|-----|-------|-------|-------------------|
| Öğrenci | ornek@istanbularel.edu.tr | Test1234! | Kayıt sayfasından |
| PDR Uzmanı | pdr@arel.edu.tr | PdrSifre123 | Admin panelinden veya DBeaver'dan |
| Admin | admin@arel.edu.tr | AdminSifre123 | DBeaver'dan elle |

---

## Güvenlik Özellikleri

- **bcrypt** ile şifre hashleme (SHA yerine — salt ekliyor, brute force'a dayanıklı)
- **JWT token** ile stateless kimlik doğrulama (24 saat geçerli)
- **Üç katmanlı anonimlik** — email, isim, sınıf hiçbir yerde görünmez
- **Domain kontrolü** — sadece @istanbularel.edu.tr ile kayıt
- **Rol bazlı erişim** — öğrenci, PDR, admin ayrı yetkiler
- **Otomatik moderasyon** — 3+ şikayet alan içerik otomatik gizlenir
- **Kimlik erişim logu** — admin kimlik bilgisine eriştiğinde sebep zorunlu, log tutulur
- **Otomatik ban** — 3+ uyarı alan hesap otomatik askıya alınır
- **Kendini şikayet engeli** — kullanıcı kendi postunu şikayet edemez
- **.env güvenliği** — hassas bilgiler .gitignore'da, repo'ya push edilmez

---

## 📊 Sprint Planlaması

| Sprint | Süre | SP | Kapsam | Durum |
|--------|------|----|--------|-------|
| Sprint 1 | 2 hafta | 16 | Auth + Mood Tracker | ✅ Tamamlandı |
| Sprint 2 | 2 hafta | 29 | Forum + Acil Destek + Mood Alert | ✅ Tamamlandı |
| Sprint 3 | 3 hafta | 36 | Blog + Motivasyon + PDR Panel + Admin Panel | ✅ Tamamlandı |
| Sprint 4 | 2 hafta | 12 | Kişilik Testleri + İyileştirme + KVKK | ✅ Tamamlandı |

**Toplam:** 18 User Story, 76+ Story Point, 4 Sprint

---

## Paydaş İletişimi

Proje boyunca Arel Üniversitesi PDR Birimi'nden **Yeliz Arda** ile 5 görüşme gerçekleştirildi:

1. Proje tanıtımı ve işbirliği teklifi
2. Ekip tanıtımı, anonimlik ve etik çerçeve
3. İlk prototip demo, blog ve motivasyon planlama
4. Sprint 2 demo, forum ve acil destek gösterimi
5. Final demo, tüm modüller, gelecek planlama

Her görüşmede alınan geri bildirimler sprint planlamasına yansıtılmıştır.

---

## Özellikler

### Öğrenci
- Arel maili ile anonim kayıt/giriş
- Günlük mood takibi (5 emoji + not)
- Haftalık mood grafiği
- 7+ gün olumsuz mood uyarısı
- Anonim forum (soru/deneyim paylaşma)
- Upvote ve yorum sistemi
- İçerik şikayet mekanizması
- Acil destek (nefes egzersizi, grounding, kriz hatları)
- Günlük motivasyon mesajı
- PDR blog yazılarını okuma
- Kişilik testleri (stres, iletişim, sınav kaygısı)

### PDR Uzmanı
- Anonim öğrenci istatistikleri
- Blog yazısı oluşturma/yönetme
- Forumda duyuru paylaşma
- Kimlik talep sistemi (admin onayı ile)
- Motivasyon mesajı yönetimi

### Admin
- Şikayet edilen içerik moderasyonu
- PDR uzmanı hesap oluşturma
- Kimlik erişim (loglanır, sebep zorunlu)
- Kullanıcı uyarı sistemi (3+ otomatik ban)
- Manuel ban/ban kaldır
- Sistem kullanım istatistikleri

---

## 📄 Lisans

Bu proje İstanbul Arel Üniversitesi Bilgisayar Mühendisliği bölümü ders projesi kapsamında geliştirilmiştir.

---

<p align="center">
  <strong>Yalnız Değilsin. KampüsDestek Yanında.</strong>
</p>
