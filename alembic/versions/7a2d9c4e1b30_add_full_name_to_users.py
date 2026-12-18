"""Add full name to users."""

from alembic import op
import sqlalchemy as sa

revision = "7a2d9c4e1b30"
down_revision = "ccff44e8bfc2"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("full_name", sa.String(length=100), nullable=True),
    )
    op.execute(
        "UPDATE users SET full_name = split_part(email, '@', 1) "
        "WHERE full_name IS NULL"
    )
    op.alter_column("users", "full_name", nullable=False)


def downgrade() -> None:
    op.drop_column("users", "full_name")
