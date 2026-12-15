from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    DateTime,
    CheckConstraint
)

from database import Base


class Solve(Base):
    __tablename__ = "solves"

    id = Column(Integer, primary_key=True)

    time = Column(Float, nullable=False)

    penalty = Column(
        String(4),
        nullable=False,
        default="None"
    )

    scramble = Column(String(500), nullable=True)

    notes = Column(String(500), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    __table_args__ = (
        CheckConstraint(
            "time > 0",
            name="positive_solve_time"
        ),
        CheckConstraint(
            "penalty IN ('None', '+2', 'DNF')",
            name="valid_penalty"
        ),
    )
