CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    anonymous_name VARCHAR(50) UNIQUE NOT NULL,
    department VARCHAR(100), -- NOT NULL kaldırıldı
    grade INTEGER,           -- NOT NULL kaldırıldı
    role VARCHAR(20) NOT NULL DEFAULT 'ogrenci' CHECK (role IN ('ogrenci', 'pdr_uzmani', 'admin')),
    is_verified BOOLEAN DEFAULT FALSE,
    motivation_index INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT chk_role_requirements CHECK (
        (role = 'ogrenci' AND department IS NOT NULL AND grade IS NOT NULL AND grade BETWEEN 1 AND 4)
        OR 
        (role IN ('pdr_uzmani', 'admin')) 
    )
);

-- Mood kayitlari
CREATE TABLE mood_entries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mood_value INTEGER NOT NULL CHECK (mood_value BETWEEN 1 AND 5),
    note VARCHAR(500),
    entry_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, entry_date)
);

-- Forum postlari
CREATE TABLE forum_posts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    is_pdr_announcement BOOLEAN DEFAULT FALSE,
    is_hidden BOOLEAN DEFAULT FALSE,
    upvote_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Forum yorumlari
CREATE TABLE forum_comments (
    id SERIAL PRIMARY KEY,
    post_id INTEGER NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Forum oylari
CREATE TABLE forum_votes (
    id SERIAL PRIMARY KEY,
    post_id INTEGER NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Sikayetler
CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    post_id INTEGER NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL CHECK (category IN ('kufur', 'spam', 'zararli_tavsiye')),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Blog yazilari
CREATE TABLE blog_posts (
    id SERIAL PRIMARY KEY,
    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Motivasyon mesajlari
CREATE TABLE motivation_messages (
    id SERIAL PRIMARY KEY,
    message VARCHAR(300) NOT NULL,
    sort_order INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Uyarilar
CREATE TABLE warnings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    admin_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexler (performans icin)
CREATE INDEX idx_mood_user_date ON mood_entries(user_id, entry_date);
CREATE INDEX idx_forum_posts_category ON forum_posts(category);
CREATE INDEX idx_forum_posts_hidden ON forum_posts(is_hidden);
CREATE INDEX idx_forum_posts_created ON forum_posts(created_at DESC);
CREATE INDEX idx_blog_published ON blog_posts(is_published, published_at DESC);
CREATE INDEX idx_reports_post ON reports(post_id);

-- 30 Motivasyon mesaji (baslangic verisi)
INSERT INTO motivation_messages (message, sort_order) VALUES
('Bugün zor gelebilir, ama yarın bugünün gücüyle başlayacaksın.', 1),
('Küçük adımlar da ilerlemedir. Kendine güven.', 2),
('Her yeni gün, yeni bir başlangıç fırsatıdır.', 3),
('Mükemmel olmak zorunda değilsin, sadece elinden gelenin en iyisini yap.', 4),
('Zorluklarla yüzleşmek seni daha güçlü yapar.', 5),
('Kendine karşı nazik ol, herkes kendi hızında ilerler.', 6),
('Bugün bir şeyleri başaramadıysan bile, denemiş olman önemli.', 7),
('Yardım istemek güçlülük işaretidir, zayıflık değil.', 8),
('Sen düşündüğünden çok daha dayanıklısın.', 9),
('Her şeyin bir çözümü var, sadece doğru zamanda bulursun.', 10),
('Bugün kendine bir iyilik yap, bunu hak ediyorsun.', 11),
('Başarı bir süreçtir, bir an değil. Sabırlı ol.', 12),
('Hatalar öğrenmenin en değerli yoludur.', 13),
('Kendini başkalarıyla kıyaslama, kendi yolculuğuna odaklan.', 14),
('Nefes al, şu andasın ve bu yeterli.', 15),
('Zor zamanlar geçici, ama kazandığın güç kalıcıdır.', 16),
('Bugün yapabileceğin en küçük şeyle başla.', 17),
('Senin de hikayenin güzel günleri olacak.', 18),
('Pes etme, en karanlık an şafaktan hemen öncedir.', 19),
('Kendine inanmak, başarının yarısıdır.', 20),
('Her gün biraz daha iyiye gidiyorsun, fark etmesen bile.', 21),
('Mola vermek tembellik değil, kendine saygıdır.', 22),
('Duygularını hissetmene izin ver, bu insanca.', 23),
('Bugün bir şey için minnettar ol, küçük de olsa.', 24),
('Sen bu dünyada bir fark yaratıyorsun.', 25),
('Endişelerin gerçeğe dönüşmek zorunda değil.', 26),
('Adım adım, gün gün, her şey yerine oturacak.', 27),
('Kendine vakit ayırmak bencillik değil, gerekliliktir.', 28),
('Başkalarının senden beklentileri senin sınırlarını belirlemez.', 29),
('Bugünü güzel geçirmek için bir sebep bul, küçük de olsa.', 30);
