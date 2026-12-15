from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Solve
from schemas import SolveCreate, SolveResponse


router = APIRouter(
    prefix="/solves",
    tags=["Solves"]
)


# Find a solve or return a 404 error
def get_solve_or_404(solve_id: int, db: Session):
    solve = db.get(Solve, solve_id)

    if solve is None:
        raise HTTPException(
            status_code=404,
            detail="Solve not found"
        )

    return solve


# Create a solve
@router.post("", response_model=SolveResponse, status_code=201)
def create_solve(
    solve: SolveCreate,
    db: Session = Depends(get_db)
):
    new_solve = Solve(**solve.model_dump())

    db.add(new_solve)
    db.commit()
    db.refresh(new_solve)

    return new_solve


# Retrieve all solves
@router.get("", response_model=list[SolveResponse])
def get_solves(db: Session = Depends(get_db)):
    statement = select(Solve).order_by(
        Solve.created_at.desc(),
        Solve.id.desc()
    )

    return db.scalars(statement).all()


# Retrieve an individual solve
@router.get("/{solve_id}", response_model=SolveResponse)
def get_solve(
    solve_id: int,
    db: Session = Depends(get_db)
):
    return get_solve_or_404(solve_id, db)


# Update a solve
@router.put("/{solve_id}", response_model=SolveResponse)
def update_solve(
    solve_id: int,
    updated_solve: SolveCreate,
    db: Session = Depends(get_db)
):
    solve = get_solve_or_404(solve_id, db)

    solve.time = updated_solve.time
    solve.penalty = updated_solve.penalty
    solve.scramble = updated_solve.scramble
    solve.notes = updated_solve.notes

    db.commit()
    db.refresh(solve)

    return solve


# Delete a solve
@router.delete("/{solve_id}", status_code=204)
def delete_solve(
    solve_id: int,
    db: Session = Depends(get_db)
):
    solve = get_solve_or_404(solve_id, db)

    db.delete(solve)
    db.commit()

    return Response(status_code=204)
