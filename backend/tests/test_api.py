import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import main
from database import Base, get_db


@pytest.fixture
def client(monkeypatch):
    # Create an isolated in-memory test database
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )

    TestingSessionLocal = sessionmaker(bind=engine)

    Base.metadata.create_all(bind=engine)

    # Ensure application startup also uses the test database
    monkeypatch.setattr(main, "engine", engine)

    def override_get_db():
        db = TestingSessionLocal()

        try:
            yield db
        finally:
            db.close()

    main.app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(main.app) as test_client:
            yield test_client
    finally:
        main.app.dependency_overrides.clear()
        engine.dispose()


# Create

def test_create_solve(client):
    response = client.post("/solves", json={
        "time": 15.32,
        "penalty": "None",
        "notes": "Good solve"
    })

    assert response.status_code == 201
    assert response.json()["time"] == 15.32
    assert response.json()["notes"] == "Good solve"
    assert "id" in response.json()


# Read

def test_get_empty_solves(client):
    response = client.get("/solves")

    assert response.status_code == 200
    assert response.json() == []


def test_get_all_solves(client):
    client.post("/solves", json={"time": 12.45})
    client.post("/solves", json={"time": 16.32})

    response = client.get("/solves")

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_get_single_solve(client):
    created = client.post("/solves", json={"time": 14.56})

    assert created.status_code == 201

    solve_id = created.json()["id"]

    response = client.get(f"/solves/{solve_id}")

    assert response.status_code == 200
    assert response.json()["time"] == 14.56


# Update

def test_update_solve(client):
    created = client.post("/solves", json={"time": 15.00})

    assert created.status_code == 201

    solve_id = created.json()["id"]

    response = client.put(f"/solves/{solve_id}", json={
        "time": 13.50,
        "penalty": "+2"
    })

    assert response.status_code == 200
    assert response.json()["time"] == 13.50
    assert response.json()["penalty"] == "+2"

    saved = client.get(f"/solves/{solve_id}")

    assert saved.json()["time"] == 13.50


# Delete

def test_delete_solve(client):
    created = client.post("/solves", json={"time": 15.00})

    assert created.status_code == 201

    solve_id = created.json()["id"]

    response = client.delete(f"/solves/{solve_id}")

    assert response.status_code == 204

    check = client.get(f"/solves/{solve_id}")

    assert check.status_code == 404


# Input validation

def test_negative_time(client):
    response = client.post("/solves", json={"time": -5})

    assert response.status_code == 422


def test_zero_time(client):
    response = client.post("/solves", json={"time": 0})

    assert response.status_code == 422


def test_invalid_penalty(client):
    response = client.post("/solves", json={
        "time": 15,
        "penalty": "+5"
    })

    assert response.status_code == 422


def test_missing_time(client):
    response = client.post("/solves", json={
        "notes": "Missing time"
    })

    assert response.status_code == 422


# Error handling

def test_nonexistent_solve(client):
    response = client.get("/solves/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Solve not found"


# Analytics integration tests

def test_empty_stats(client):
    response = client.get("/stats")

    assert response.status_code == 200

    data = response.json()

    assert data["total_solves"] == 0
    assert data["personal_best"] is None
    assert data["mean"] is None
    assert data["ao5"] is None
    assert data["ao12"] is None
    assert data["ao100"] is None
    assert data["consistency"] is None


def test_solve_statistics(client):
    times = [10, 12, 14, 16, 18]

    for time in times:
        client.post("/solves", json={"time": time})

    response = client.get("/stats")

    assert response.status_code == 200

    data = response.json()

    assert data["total_solves"] == 5
    assert data["personal_best"] == 10
    assert data["mean"] == 14
    assert data["ao5"] == 14
    assert data["consistency"] == 2.83


def test_stats_with_penalties(client):
    client.post("/solves", json={
        "time": 10,
        "penalty": "+2"
    })

    client.post("/solves", json={
        "time": 8,
        "penalty": "DNF"
    })

    client.post("/solves", json={"time": 16})

    response = client.get("/stats")

    assert response.status_code == 200

    data = response.json()

    assert data["total_solves"] == 3
    assert data["personal_best"] == 12
    assert data["mean"] == 14
    assert data["dnf_count"] == 1


def test_stats_latest_average(client):
    times = [100, 10, 12, 14, 16, 18]

    for time in times:
        client.post("/solves", json={"time": time})

    response = client.get("/stats")

    assert response.status_code == 200
    assert response.json()["ao5"] == 14


def test_stats_after_deletion(client):
    created = client.post("/solves", json={"time": 10})
    client.post("/solves", json={"time": 15})

    solve_id = created.json()["id"]

    client.delete(f"/solves/{solve_id}")

    response = client.get("/stats")

    assert response.status_code == 200
    assert response.json()["total_solves"] == 1
    assert response.json()["personal_best"] == 15
