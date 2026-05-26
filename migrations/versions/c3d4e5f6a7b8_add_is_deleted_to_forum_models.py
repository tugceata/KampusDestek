"""add is_deleted to forum models


"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'c3d4e5f6a7b8'
down_revision = 'b2c3d4e5f6a7'
branch_labels = None
depends_on = None


def upgrade():
    # forum_posts tablosuna is_deleted ekle
    op.add_column('forum_posts', sa.Column('is_deleted', sa.Boolean(), nullable=False, server_default='false'))
    
    # forum_comments tablosuna is_deleted ekle
    op.add_column('forum_comments', sa.Column('is_deleted', sa.Boolean(), nullable=False, server_default='false'))


def downgrade():
    op.drop_column('forum_comments', 'is_deleted')
    op.drop_column('forum_posts', 'is_deleted')
