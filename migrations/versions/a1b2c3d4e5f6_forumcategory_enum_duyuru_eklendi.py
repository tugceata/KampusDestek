# ForumPost tablosundaki category sütununu boş bırakılabilir (nullable) yaptık.
# Duyurularda kategori olmadığı için bu gerekli.

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'a1b2c3d4e5f6'
down_revision = '8282633ffbb8'
branch_labels = None
depends_on = None


def upgrade():
    # category sütununu boş bırakılabilir yap (duyurular için)
    op.alter_column('forum_posts', 'category', nullable=True)


def downgrade():
    op.alter_column('forum_posts', 'category', nullable=False)
