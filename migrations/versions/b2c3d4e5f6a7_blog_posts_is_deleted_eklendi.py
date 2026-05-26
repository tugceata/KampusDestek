# blog_posts tablosuna is_deleted sutunu eklendi

from alembic import op
import sqlalchemy as sa

revision = 'b2c3d4e5f6a7'
down_revision = 'a1b2c3d4e5f6'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('blog_posts', sa.Column('is_deleted', sa.Boolean(), nullable=False, server_default='false'))


def downgrade():
    op.drop_column('blog_posts', 'is_deleted')
