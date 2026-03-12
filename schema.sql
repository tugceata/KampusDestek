-- 1. ENUM TYPES
CREATE TYPE user_role AS ENUM ('ogrenci','pdr_uzmani','admin');
CREATE TYPE report_category AS ENUM ('kufur', 'spam', 'zararli_tavsiye');
CREATE TYPE forum_category AS ENUM ('sinav_stresi', 'kariyer_kaygisi', 'akademik_destek', 'uyum', 'motivasyon', 'iliskiler','tumu');


-- 2. TABLOLAR
CREATE TABLE auth_users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL, 
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    auth_id INTEGER UNIQUE REFERENCES auth_users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'ogrenci',
    department VARCHAR(100),
    grade INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_student_fields CHECK (
        (role='ogrenci' AND department IS NOT NULL AND grade BETWEEN 1 AND 4) OR role <> 'ogrenci'
    )
);

CREATE TABLE anonymous_profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    anonymous_name VARCHAR(50) UNIQUE NOT NULL,
    motivation_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mood_entries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mood_value INTEGER NOT NULL CHECK (mood_value BETWEEN 1 AND 5),
    note VARCHAR(500),
    entry_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, entry_date)
);

CREATE TABLE crisis_alerts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved BOOLEAN DEFAULT FALSE
);

CREATE TABLE forum_posts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    category forum_category NOT NULL,
    content TEXT NOT NULL,
    is_pdr_announcement BOOLEAN DEFAULT FALSE,
    is_hidden BOOLEAN DEFAULT FALSE,
    upvote_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE forum_comments (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES forum_posts(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE forum_votes (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES forum_posts(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id,user_id)
);

CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES forum_posts(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    category report_category NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id,user_id)
);

CREATE TABLE blog_posts (
    id SERIAL PRIMARY KEY,
    author_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) UNIQUE NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE motivation_messages (
    id SERIAL PRIMARY KEY,
    message VARCHAR(300) NOT NULL,
    sort_order INTEGER NOT NULL UNIQUE, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE warnings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    admin_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PERFORMANS İÇİN İNDEKSLER 
CREATE INDEX idx_mood_user_date ON mood_entries(user_id, entry_date);
CREATE INDEX idx_forum_posts_category ON forum_posts(category);
CREATE INDEX idx_forum_posts_hidden ON forum_posts(is_hidden);
CREATE INDEX idx_crisis_resolved ON crisis_alerts(resolved);

-- 4. OTOMASYON: TETİKLEYİCİ FONKSİYONLAR (Triggers)

-- A) Yorum ve Oy Sayılarını Otomatik Güncelleyemek icin
CREATE OR REPLACE FUNCTION update_forum_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_TABLE_NAME = 'forum_comments') THEN
        IF (TG_OP = 'INSERT') THEN UPDATE forum_posts SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
        ELSIF (TG_OP = 'DELETE') THEN UPDATE forum_posts SET comment_count = comment_count - 1 WHERE id = OLD.post_id;
        END IF;
    ELSIF (TG_TABLE_NAME = 'forum_votes') THEN
        IF (TG_OP = 'INSERT') THEN UPDATE forum_posts SET upvote_count = upvote_count + 1 WHERE id = NEW.post_id;
        ELSIF (TG_OP = 'DELETE') THEN UPDATE forum_posts SET upvote_count = upvote_count - 1 WHERE id = OLD.post_id;
        END IF;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_comment_count AFTER INSERT OR DELETE ON forum_comments FOR EACH ROW EXECUTE FUNCTION update_forum_counts();
CREATE TRIGGER trg_vote_count AFTER INSERT OR DELETE ON forum_votes FOR EACH ROW EXECUTE FUNCTION update_forum_counts();

-- B) Güvenlik: Sadece Adminler Uyarı (Warning) Verebilir Kontrolü
CREATE OR REPLACE FUNCTION check_admin_role()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.admin_id IS NOT NULL THEN
        IF (SELECT role FROM users WHERE id = NEW.admin_id) != 'admin' THEN
            RAISE EXCEPTION 'Güvenlik İhlali: Sadece yetkili adminler uyarı oluşturabilir.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_admin BEFORE INSERT OR UPDATE ON warnings FOR EACH ROW EXECUTE FUNCTION check_admin_role();

-- 5. BAŞLANGIÇ VERİLERİ (DAHA SONRA DEGISECEGIZ)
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
