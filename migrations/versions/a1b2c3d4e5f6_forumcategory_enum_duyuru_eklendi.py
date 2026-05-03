#ForumCategory enum tipine 'duyuru' degeri eklendi

from alembic import op


# revision identifiers, used by Alembic.
revision = 'a1b2c3d4e5f6'
down_revision = '8282633ffbb8'
branch_labels = None
depends_on = None


def upgrade():
    # PostgreSQL'deki forumcategory enum tipine yeni 'duyuru' değerini ekle
    op.execute("ALTER TYPE forumcategory ADD VALUE IF NOT EXISTS 'duyuru'")


def downgrade():
    # PostgreSQL'de enum'dan değer silmek doğrudan desteklenmez.
    # Gerekirse enum'u yeniden oluşturmak gerekir, ancak bu riskli olduğundan burada sadece bilgilendirme bırakıyoruz.
    pass
