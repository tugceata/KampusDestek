"""add visible badges to users

Revision ID: 720598608c44
Revises: af4dcac9ae13
Create Date: 2026-05-27 09:00:12.501771

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '720598608c44'
down_revision = 'af4dcac9ae13'
branch_labels = None
depends_on = None


def upgrade():
    # 'users' tablosuna 'visible_badges' adında yeni bir metin (TEXT) sütunu ekler.
    op.execute(
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS visible_badges TEXT DEFAULT ''"
    )


def downgrade():
    # İşlemi geri almak istersek 'visible_badges' sütununu siler.
    op.drop_column('users', 'visible_badges')