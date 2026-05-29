"""
KampusDestek - Veritabanı Modelleri
Platformun PostgreSQL/SQLAlchemy ORM ile tanımlanmış tüm veri yapılarını içerir.
"""

from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, date, timezone
import enum

db = SQLAlchemy()

# ==============================================================================
# ENUM TİPLERİ
# ==============================================================================

class UserRole(enum.Enum):
    ogrenci = "ogrenci"
    pdr_uzmani = "pdr_uzmani"
    admin = "admin"

class ReportCategory(enum.Enum):
    kufur = "kufur"
    spam = "spam"
    zararli_tavsiye = "zararli_tavsiye"

class ForumCategory(enum.Enum):
    sinav_stresi = "sinav_stresi"
    kariyer_kaygisi = "kariyer_kaygisi"
    akademik_destek = "akademik_destek"
    uyum = "uyum"
    motivasyon = "motivasyon"
    iliskiler = "iliskiler"

class IdentityRequestStatus(enum.Enum):
    beklemede = "beklemede"
    onaylandi = "onaylandi"
    reddedildi = "reddedildi"


# ==============================================================================
# KİMLİK DOĞRULAMA (AUTH)
# ==============================================================================

class AuthUser(db.Model):
    """Kullanıcı giriş bilgileri tablosu (Email, Şifre vb.)."""
    __tablename__ = "auth_users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.Text, nullable=False)
    email_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = db.relationship("User", backref="auth", uselist=False, cascade="all, delete-orphan")

    def __repr__(self):
        return f"<AuthUser {self.email}>"


# ==============================================================================
# KULLANICI & PROFİL 
# ==============================================================================

class User(db.Model):
    """Kullanıcının platformdaki rol, bölüm, sınıf gibi temel profil bilgileri."""
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    auth_id = db.Column(db.Integer, db.ForeignKey("auth_users.id", ondelete="CASCADE"), unique=True)
    role = db.Column(db.Enum(UserRole), nullable=False, default=UserRole.ogrenci)
    department = db.Column(db.String(100))
    grade = db.Column(db.Integer)
    is_banned = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    
    avatar_id = db.Column(db.String(50), nullable=True, default='default-student')
    earned_badges = db.Column(db.Text, nullable=True, default='')
    visible_badges = db.Column(db.Text, nullable=True, default='')
    
    anonymous_profile = db.relationship("AnonymousProfile", backref="user", uselist=False, cascade="all, delete-orphan")
    mood_entries = db.relationship("MoodEntry", backref="user", cascade="all, delete-orphan")
    forum_posts = db.relationship("ForumPost", backref="user", cascade="all, delete-orphan")
    forum_comments = db.relationship("ForumComment", backref="user", cascade="all, delete-orphan")
    forum_votes = db.relationship("ForumVote", backref="user", cascade="all, delete-orphan")
    reports = db.relationship("Report", backref="user", cascade="all, delete-orphan")
    crisis_alerts = db.relationship("CrisisAlert", backref="user", cascade="all, delete-orphan")
    blog_posts = db.relationship("BlogPost", backref="author", cascade="all, delete-orphan")
    warnings_received = db.relationship("Warning", backref="warned_user", foreign_keys="Warning.user_id", cascade="all, delete-orphan")
    warnings_given = db.relationship("Warning", backref="admin", foreign_keys="Warning.admin_id")

    def __repr__(self):
        return f"<User {self.id} role={self.role.value}>"

class AnonymousProfile(db.Model):
    """Öğrencilerin forumda kimliklerini gizlemek için kullandıkları takma ad bilgileri."""
    __tablename__ = "anonymous_profiles"

    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    anonymous_name = db.Column(db.String(50), unique=True, nullable=False)
    motivation_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<AnonymousProfile {self.anonymous_name}>"


# ==============================================================================
# DUYGU DURUMU & KRİZ TAKİBİ
# ==============================================================================

class MoodEntry(db.Model):
    """Öğrencilerin günlük ruh hali (Mood) kayıtları."""
    __tablename__ = "mood_entries"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    mood_value = db.Column(db.Integer, nullable=False)  # 1-5 arasi
    note = db.Column(db.String(500))
    entry_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        db.UniqueConstraint("user_id", "entry_date", name="uq_mood_user_date"),
        db.CheckConstraint("mood_value BETWEEN 1 AND 5", name="chk_mood_value"),
    )

    def __repr__(self):
        return f"<MoodEntry user={self.user_id} date={self.entry_date} mood={self.mood_value}>"

class CrisisAlert(db.Model):
    """Üst üste düşük ruh hali bildiren öğrenciler için oluşturulan sistem uyarıları."""
    __tablename__ = "crisis_alerts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    detected_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    resolved = db.Column(db.Boolean, default=False)

    def __repr__(self):
        return f"<CrisisAlert user={self.user_id} resolved={self.resolved}>"


# ==============================================================================
# FORUM & ETKİLEŞİM
# ==============================================================================

class ForumPost(db.Model):
    """Kullanıcılar tarafından oluşturulan ana tartışma başlıkları."""
    __tablename__ = "forum_posts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    category = db.Column(db.Enum(ForumCategory), nullable=True)
    content = db.Column(db.Text, nullable=False)
    is_pdr_announcement = db.Column(db.Boolean, default=False)
    is_hidden = db.Column(db.Boolean, default=False)
    upvote_count = db.Column(db.Integer, default=0)
    comment_count = db.Column(db.Integer, default=0)
    is_deleted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    comments = db.relationship("ForumComment", backref="post", cascade="all, delete-orphan")
    votes = db.relationship("ForumVote", backref="post", cascade="all, delete-orphan")
    post_reports = db.relationship("Report", backref="post", cascade="all, delete-orphan")

    def __repr__(self):
        cat = self.category.value if self.category else "duyuru"
        return f"<ForumPost {self.id} cat={cat}>"


class ForumComment(db.Model):
    """Gönderilere yapılan yanıtlar."""
    __tablename__ = "forum_comments"

    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="CASCADE"))
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    content = db.Column(db.Text, nullable=False)
    is_deleted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<ForumComment {self.id} post={self.post_id}>"


class ForumVote(db.Model):
    """Gönderilere verilen beğeni (upvote) kayıtları."""
    __tablename__ = "forum_votes"

    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="CASCADE"))
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        db.UniqueConstraint("post_id", "user_id", name="uq_vote_post_user"),
    )

    def __repr__(self):
        return f"<ForumVote post={self.post_id} user={self.user_id}>"


# ==============================================================================
# YÖNETİM & DİSİPLİN
# ==============================================================================

class Report(db.Model):
    """Kullanıcıların kural ihlali yapan içerikleri bildirmesi."""
    __tablename__ = "reports"

    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="CASCADE"))
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    category = db.Column(db.Enum(ReportCategory), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        db.UniqueConstraint("post_id", "user_id", name="uq_report_post_user"),
    )

    def __repr__(self):
        return f"<Report post={self.post_id} cat={self.category.value}>"


class Warning(db.Model):
    """
    Yöneticiler tarafından kullanıcılara iletilen uyarılar.
    Aynı içerik (post/comment) üzerinden mükerrer uyarı yapılmasını engeller.
    """
    __tablename__ = "warnings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    admin_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    
    # İlgili içeriği referans alan alanlar (Mükerrer uyarıları engellemek için eklendi)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="SET NULL"), nullable=True)
    comment_id = db.Column(db.Integer, db.ForeignKey("forum_comments.id", ondelete="SET NULL"), nullable=True)
    
    reason = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False) # Zorunlu uyarı modalı takibi
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<Warning user={self.user_id} by={self.admin_id} read={self.is_read}>"


class IdentityRequest(db.Model):
    """PDR uzmanlarının gerekli durumlarda öğrencilerin gerçek kimliklerini adminlerden talep etmesi."""
    __tablename__ = "identity_requests"

    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="CASCADE"))
    comment_id = db.Column(db.Integer, db.ForeignKey("forum_comments.id", ondelete="CASCADE"), nullable=True)
    requested_by = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    reason = db.Column(db.String(500), nullable=False)
    status = db.Column(db.Enum(IdentityRequestStatus), default=IdentityRequestStatus.beklemede)
    reviewed_by = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reviewed_at = db.Column(db.DateTime(timezone=True), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<IdentityRequest post={self.post_id} status={self.status}>"


class AdminAccessLog(db.Model):
    """Admin kimlik ifşa logları. Veri gizliliği için her ifşa işlemi kayıt altına alınır."""
    __tablename__ = "admin_access_logs"

    id = db.Column(db.Integer, primary_key=True)
    admin_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    target_user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="SET NULL"), nullable=True)
    reason = db.Column(db.String(500), nullable=False)
    accessed_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<AdminAccessLog admin={self.admin_id} target={self.target_user_id}>"


# ==============================================================================
# İÇERİK (BLOG & MOTİVASYON)
# ==============================================================================

class BlogPost(db.Model):
    """PDR uzmanları tarafından hazırlanan bilgilendirici blog yazıları."""
    __tablename__ = "blog_posts"

    id = db.Column(db.Integer, primary_key=True)
    author_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    title = db.Column(db.String(200), nullable=False)
    slug = db.Column(db.String(200), unique=True, nullable=False)
    content = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(100), nullable=False)
    is_published = db.Column(db.Boolean, default=False)
    is_deleted = db.Column(db.Boolean, default=False)
    published_at = db.Column(db.DateTime(timezone=True))
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<BlogPost {self.title[:30]}>"

class VerificationCode(db.Model):
    """Email doğrulama ve şifre sıfırlama kodları."""
    __tablename__ = "verification_codes"

    id         = db.Column(db.Integer, primary_key=True)
    email      = db.Column(db.String(255), nullable=False, index=True)
    code       = db.Column(db.String(6), nullable=False)
    code_type  = db.Column(db.String(20), nullable=False)  # "register" | "reset"
    expires_at = db.Column(db.DateTime(timezone=True), nullable=False)
    is_used    = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime(timezone=True),
                           default=lambda: datetime.now(timezone.utc))

    def is_expired(self) -> bool:
        return datetime.now(timezone.utc) > self.expires_at

    def __repr__(self):
        return f"<VerificationCode {self.email} type={self.code_type} used={self.is_used}>"

class MotivationMessage(db.Model):
    """Sistem tarafından öğrencilere günlük olarak gösterilen motivasyon mesajları."""
    __tablename__ = "motivation_messages"

    id = db.Column(db.Integer, primary_key=True)
    message = db.Column(db.String(300), nullable=False)
    sort_order = db.Column(db.Integer, unique=True, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<MotivationMessage {self.sort_order}>"


def seed_motivation_messages():
    """Veritabanı kurulumunda varsayılan 30 motivasyon mesajını yükler."""
    messages = [
        (1, "Bugün zor gelebilir, ama yarın bugünün gücüyle başlayacaksın."),
        (2, "Küçük adımlar da ilerlemedir. Kendine güven."),
        (3, "Her yeni gün, yeni bir başlangıç fırsatıdır."),
        (4, "Mükemmel olmak zorunda değilsin, sadece elinden gelenin en iyisini yap."),
        (5, "Zorluklarla yüzleşmek seni daha güçlü yapar."),
        (6, "Kendine karşı nazik ol, herkes kendi hızında ilerler."),
        (7, "Bugün bir şeyleri başaramadıysan bile, denemiş olman önemli."),
        (8, "Yardım istemek güçlülük işaretidir, zayıflık değil."),
        (9, "Sen düşündüğünden çok daha dayanıklısın."),
        (10, "Her şeyin bir çözümü var, sadece doğru zamanda bulursun."),
        (11, "Bugün kendine bir iyilik yap, bunu hak ediyorsun."),
        (12, "Başarı bir süreçtir, bir an değil. Sabırlı ol."),
        (13, "Hatalar öğrenmenin en değerli yoludur."),
        (14, "Kendini başkalarıyla kıyaslama, kendi yolculuğuna odaklan."),
        (15, "Nefes al, şu andasın ve bu yeterli."),
        (16, "Zor zamanlar geçici, ama kazandığın güç kalıcıdır."),
        (17, "Bugün yapabileceğin en küçük şeyle başla."),
        (18, "Senin de hikayenin güzel günleri olacak."),
        (19, "Pes etme, en karanlık an şafaktan hemen öncedir."),
        (20, "Kendine inanmak, başarının yarısıdır."),
        (21, "Her gün biraz daha iyiye gidiyorsun, fark etmesen bile."),
        (22, "Mola vermek tembellik değil, kendine saygıdır."),
        (23, "Duygularını hissetmene izin ver, bu insanca."),
        (24, "Bugün bir şey için minnettar ol, küçük de olsa."),
        (25, "Sen bu dünyada bir fark yaratıyorsun."),
        (26, "Endişelerin gerçeğe dönüşmek zorunda değil."),
        (27, "Adım adım, gün gün, her şey yerine oturacak."),
        (28, "Kendine vakit ayırmak bencillik değil, gerekliliktir."),
        (29, "Başkalarının senden beklentileri senin sınırlarını belirlemez."),
        (30, "Bugünü güzel geçirmek için bir sebep bul, küçük de olsa."),
    ]

    for sort_order, message in messages:
        existing = MotivationMessage.query.filter_by(sort_order=sort_order).first()
        if not existing:
            db.session.add(MotivationMessage(message=message, sort_order=sort_order))

    db.session.commit()