"""Kullanicilara is_banned alani eklendi
Revision ID: 279b72188b3f
Revises: 05bddc107a31
Create Date: 2026-05-07 23:29:15.332672
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '279b72188b3f'
down_revision = '05bddc107a31'
branch_labels = None
depends_on = None


def upgrade():
    op.execute("CREATE TYPE IF NOT EXISTS identityrequeststatus AS ENUM ('beklemede', 'onaylandi', 'reddedildi')")

    with op.batch_alter_table('identity_requests', schema=None) as batch_op:
        batch_op.alter_column('status',
               existing_type=sa.VARCHAR(length=20),
               type_=sa.Enum('beklemede', 'onaylandi', 'reddedildi', name='identityrequeststatus'),
               existing_nullable=True,
               postgresql_using="status::identityrequeststatus")

    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.add_column(sa.Column('is_banned', sa.Boolean(), nullable=True))


def downgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_column('is_banned')

    with op.batch_alter_table('identity_requests', schema=None) as batch_op:
        batch_op.alter_column('status',
               existing_type=sa.Enum('beklemede', 'onaylandi', 'reddedildi', name='identityrequeststatus'),
               type_=sa.VARCHAR(length=20),
               existing_nullable=True,
               postgresql_using="status::text")  # eklendi

    op.execute("DROP TYPE IF EXISTS identityrequeststatus")  # IF EXISTS eklendi