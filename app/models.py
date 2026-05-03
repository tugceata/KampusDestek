"""
KampusDestek - Veritabanı Modelleri

SQLAlchemy ORM ile tanımlanmış tüm tablolar.
"""

from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, date, timezone
import enum

db = SQLAlchemy()


#  ENUM TİPLERİ 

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
    duyuru = "duyuru"  # PDR uzmanlarının duyuruları için ayrılmış kategori


class IdentityRequestStatus(enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


#  KİMLİK DOĞRULAMA 

class AuthUser(db.Model):
    """Giriş bilgileri tablosu."""
    __tablename__ = "auth_users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.Text, nullable=False)
    email_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # İlişki: auth_user -> user (bire bir)
    user = db.relationship("User", backref="auth", uselist=False, cascade="all, delete-orphan")

    def __repr__(self):
        return f"<AuthUser {self.email}>"


#  KULLANICI 

class User(db.Model):
    """Kullanıcı profil tablosu. Rol, bölüm ve sınıf bilgileri."""
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    auth_id = db.Column(db.Integer, db.ForeignKey("auth_users.id", ondelete="CASCADE"), unique=True)
    role = db.Column(db.Enum(UserRole), nullable=False, default=UserRole.ogrenci)
    department = db.Column(db.String(100))
    grade = db.Column(db.Integer)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # İlişkiler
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


#  ANONİM PROFİL 

class AnonymousProfile(db.Model):
    """Anonim profil bilgileri. Kimlik gizliliği için ayrı tablo."""
    __tablename__ = "anonymous_profiles"

    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    anonymous_name = db.Column(db.String(50), unique=True, nullable=False)
    motivation_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<AnonymousProfile {self.anonymous_name}>"


#  MOOD TRACKER 

class MoodEntry(db.Model):
    """Günlük ruh hali kayıtları. Günde bir kayıt."""
    __tablename__ = "mood_entries"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    mood_value = db.Column(db.Integer, nullable=False)  # 1-5 arasi
    note = db.Column(db.String(500))
    #mood_tag = db.Column(db.String(50))  # opsiyonel etiket: "anksiyet", "mutlu", "yorgun" vs.
    entry_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Günde bir kayıt kısıtlaması
    __table_args__ = (
        db.UniqueConstraint("user_id", "entry_date", name="uq_mood_user_date"),
        db.CheckConstraint("mood_value BETWEEN 1 AND 5", name="chk_mood_value"),
    )

    def __repr__(self):
        return f"<MoodEntry user={self.user_id} date={self.entry_date} mood={self.mood_value}>"


#  KRİZ UYARILARI 

class CrisisAlert(db.Model):
    """7+ gün olumsuz mood tespit edildiğinde oluşturulan uyarı kaydı."""
    __tablename__ = "crisis_alerts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    detected_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    resolved = db.Column(db.Boolean, default=False)

    def __repr__(self):
        return f"<CrisisAlert user={self.user_id} resolved={self.resolved}>"


#  FORUM 

class ForumPost(db.Model):
    """Forum paylaşımları."""
    __tablename__ = "forum_posts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    category = db.Column(db.Enum(ForumCategory), nullable=False)
    content = db.Column(db.Text, nullable=False)
    is_pdr_announcement = db.Column(db.Boolean, default=False)
    is_hidden = db.Column(db.Boolean, default=False)
    upvote_count = db.Column(db.Integer, default=0)
    comment_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # İlişkiler
    comments = db.relationship("ForumComment", backref="post", cascade="all, delete-orphan")
    votes = db.relationship("ForumVote", backref="post", cascade="all, delete-orphan")
    post_reports = db.relationship("Report", backref="post", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<ForumPost {self.id} cat={self.category.value}>"


class ForumComment(db.Model):
    """Forum yorumları."""
    __tablename__ = "forum_comments"

    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="CASCADE"))
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<ForumComment {self.id} post={self.post_id}>"


class ForumVote(db.Model):
    """Forum oyları (upvote). Kullanıcı başına post başına bir oy."""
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


#  ŞİKAYETLER 

class Report(db.Model):
    """İçerik şikayetleri. 3+ şikayette içerik otomatik gizlenir."""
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


#  BLOG 

class BlogPost(db.Model):
    """PDR uzmanları tarafından oluşturulan blog yazıları."""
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


#  MOTIVASYON 

class MotivationMessage(db.Model):
    """Günlük motivasyon mesajları. 30 mesaj döngüsel olarak gösterilir."""
    __tablename__ = "motivation_messages"

    id = db.Column(db.Integer, primary_key=True)
    message = db.Column(db.String(300), nullable=False)
    sort_order = db.Column(db.Integer, unique=True, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<MotivationMessage {self.sort_order}>"


#  UYARILAR 

class Warning(db.Model):
    """Admin tarafından kullanıcılara verilen uyarılar."""
    __tablename__ = "warnings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    admin_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"))
    reason = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<Warning user={self.user_id} by={self.admin_id}>"


#  KİMLİK TALEBİ 

class IdentityRequest(db.Model):
    """PDR uzmanlarının öğrencilerin kimlik bilgilerini talep etmesi."""
    __tablename__ = "identity_requests"

    id = db.Column(db.Integer, primary_key=True)
    pdr_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="CASCADE"), nullable=False)
    reason = db.Column(db.String(500), nullable=False)
    status = db.Column(db.Enum(IdentityRequestStatus), nullable=False, default=IdentityRequestStatus.pending)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    reviewed_at = db.Column(db.DateTime(timezone=True))
    reviewed_by = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # İlişkiler
    pdr = db.relationship("User", foreign_keys=[pdr_id], backref="identity_requests_made")
    admin = db.relationship("User", foreign_keys=[reviewed_by])
    post = db.relationship("ForumPost", backref="identity_requests")

    def __repr__(self):
        return f"<IdentityRequest {self.id} status={self.status.value}>"


#  ADMİN ERİŞİM LOGLARI 

class AdminAccessLog(db.Model):
    """Adminin kimlik bilgilerine eriştiği durumlarda (ciddi vakalar) tutulan log."""
    __tablename__ = "admin_access_logs"

    id = db.Column(db.Integer, primary_key=True)
    admin_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey("forum_posts.id", ondelete="CASCADE"), nullable=False)
    reason = db.Column(db.String(500), nullable=False)
    accessed_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # İlişkiler
    admin = db.relationship("User", foreign_keys=[admin_id])
    post = db.relationship("ForumPost", backref="admin_access_logs")

    def __repr__(self):
        return f"<AdminAccessLog {self.id} admin={self.admin_id} post={self.post_id}>"


#  BAŞLANGIÇ VERİLERİ 

def seed_motivation_messages():
    """30 motivasyon mesajını veritabanına yükler (ilk kurulumda çalıştırılır)."""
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