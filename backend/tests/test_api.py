from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import DemandStatus


SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture()
def db() -> Generator[Session, None, None]:
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db: Session) -> Generator[TestClient, None, None]:
    def override_get_db() -> Generator[Session, None, None]:
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


SAMPLE_DEMAND = {
    "title": "Melhorar dashboard",
    "description": "Adicionar gráficos de conversão",
    "requester": "Ana Silva",
    "impact": 4,
    "urgency": 3,
}


def test_create_demand(client: TestClient) -> None:
    response = client.post("/api/demands", json=SAMPLE_DEMAND)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == SAMPLE_DEMAND["title"]
    assert data["priority"] == 11  # (4 * 2) + 3
    assert data["status"] == DemandStatus.PENDENTE.value


def test_create_demand_validation(client: TestClient) -> None:
    invalid = {**SAMPLE_DEMAND, "impact": 6}
    response = client.post("/api/demands", json=invalid)
    assert response.status_code == 422


def test_list_demands_ordered_by_priority(client: TestClient) -> None:
    client.post(
        "/api/demands",
        json={**SAMPLE_DEMAND, "title": "Baixa", "impact": 1, "urgency": 1},
    )
    client.post(
        "/api/demands",
        json={**SAMPLE_DEMAND, "title": "Alta", "impact": 5, "urgency": 5},
    )
    response = client.get("/api/demands")
    assert response.status_code == 200
    items = response.json()["items"]
    assert len(items) == 2
    assert items[0]["title"] == "Alta"
    assert items[0]["priority"] == 15
    assert items[1]["title"] == "Baixa"


def test_get_demand(client: TestClient) -> None:
    created = client.post("/api/demands", json=SAMPLE_DEMAND).json()
    response = client.get(f"/api/demands/{created['id']}")
    assert response.status_code == 200
    assert response.json()["id"] == created["id"]


def test_get_demand_not_found(client: TestClient) -> None:
    response = client.get("/api/demands/999")
    assert response.status_code == 404


def test_update_status(client: TestClient) -> None:
    created = client.post("/api/demands", json=SAMPLE_DEMAND).json()
    response = client.patch(
        f"/api/demands/{created['id']}/status",
        json={"status": "Em andamento"},
    )
    assert response.status_code == 200
    assert response.json()["status"] == "Em andamento"


def test_update_demand_recalculates_priority(client: TestClient) -> None:
    created = client.post("/api/demands", json=SAMPLE_DEMAND).json()
    response = client.put(
        f"/api/demands/{created['id']}",
        json={"impact": 5, "urgency": 5},
    )
    assert response.status_code == 200
    assert response.json()["priority"] == 15


def test_filter_by_status(client: TestClient) -> None:
    created = client.post("/api/demands", json=SAMPLE_DEMAND).json()
    client.patch(
        f"/api/demands/{created['id']}/status",
        json={"status": "Concluída"},
    )
    client.post(
        "/api/demands",
        json={**SAMPLE_DEMAND, "title": "Outra", "requester": "Bruno"},
    )

    response = client.get("/api/demands", params={"status": "Concluída"})
    assert response.status_code == 200
    items = response.json()["items"]
    assert len(items) == 1
    assert items[0]["status"] == "Concluída"


def test_summary(client: TestClient) -> None:
    first = client.post("/api/demands", json=SAMPLE_DEMAND).json()
    client.post(
        "/api/demands",
        json={**SAMPLE_DEMAND, "title": "Segunda", "requester": "Bruno"},
    )
    client.patch(
        f"/api/demands/{first['id']}/status",
        json={"status": "Em andamento"},
    )

    response = client.get("/api/demands/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2
    assert data["pendentes"] == 1
    assert data["em_andamento"] == 1
    assert data["concluidas"] == 0


def test_delete_demand(client: TestClient) -> None:
    created = client.post("/api/demands", json=SAMPLE_DEMAND).json()
    response = client.delete(f"/api/demands/{created['id']}")
    assert response.status_code == 204
    assert client.get(f"/api/demands/{created['id']}").status_code == 404


def test_search(client: TestClient) -> None:
    client.post("/api/demands", json=SAMPLE_DEMAND)
    client.post(
        "/api/demands",
        json={
            **SAMPLE_DEMAND,
            "title": "Integração Slack",
            "description": "Notificações no canal",
        },
    )
    response = client.get("/api/demands", params={"search": "Slack"})
    assert response.status_code == 200
    items = response.json()["items"]
    assert len(items) == 1
    assert "Slack" in items[0]["title"]
