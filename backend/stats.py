from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Solve

from cube_stats import (
    calculate_average,
    calculate_mean,
    calculate_consistency,
    personal_best,
    apply_penalty
)


router = APIRouter(
    prefix="/stats",
    tags=["Statistics"]
)


@router.get("")
def get_statistics(db: Session = Depends(get_db)):

    # Retrieve solves in chronological order
    statement = select(Solve).order_by(
        Solve.created_at.asc(),
        Solve.id.asc()
    )

    solves = db.scalars(statement).all()

    # Apply penalties before calculating statistics
    times = [
        apply_penalty(solve.time, solve.penalty)
        for solve in solves
    ]

    return {
        "total_solves": len(times),
        "dnf_count": times.count(None),
        "personal_best": personal_best(times),
        "mean": calculate_mean(times),
        "ao5": calculate_average(times, 5),
        "ao12": calculate_average(times, 12),
        "ao100": calculate_average(times, 100),
        "consistency": calculate_consistency(times)
    }
