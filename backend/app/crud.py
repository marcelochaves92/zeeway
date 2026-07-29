import math

from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.models import Demand, DemandStatus
from app.schemas import DemandCreate, DemandUpdate, calculate_priority


def create_demand(db: Session, demand_in: DemandCreate) -> Demand:
    priority = calculate_priority(demand_in.impact, demand_in.urgency)
    demand = Demand(
        title=demand_in.title,
        description=demand_in.description,
        requester=demand_in.requester,
        impact=demand_in.impact,
        urgency=demand_in.urgency,
        status=DemandStatus.PENDENTE,
        priority=priority,
    )
    db.add(demand)
    db.commit()
    db.refresh(demand)
    return demand


def get_demand(db: Session, demand_id: int) -> Demand | None:
    return db.query(Demand).filter(Demand.id == demand_id).first()


def list_demands(
    db: Session,
    *,
    status: DemandStatus | None = None,
    requester: str | None = None,
    impact: int | None = None,
    search: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[Demand], int]:
    query = db.query(Demand)

    if status is not None:
        query = query.filter(Demand.status == status)
    if requester:
        query = query.filter(Demand.requester.ilike(f"%{requester}%"))
    if impact is not None:
        query = query.filter(Demand.impact == impact)
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(Demand.title.ilike(pattern), Demand.description.ilike(pattern))
        )

    total = query.count()
    items = (
        query.order_by(Demand.priority.desc(), Demand.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return items, total


def update_demand(db: Session, demand: Demand, demand_in: DemandUpdate) -> Demand:
    data = demand_in.model_dump(exclude_unset=True)

    for field, value in data.items():
        setattr(demand, field, value)

    if "impact" in data or "urgency" in data:
        demand.priority = calculate_priority(demand.impact, demand.urgency)

    db.commit()
    db.refresh(demand)
    return demand


def update_demand_status(
    db: Session, demand: Demand, status: DemandStatus
) -> Demand:
    demand.status = status
    db.commit()
    db.refresh(demand)
    return demand


def delete_demand(db: Session, demand: Demand) -> None:
    db.delete(demand)
    db.commit()


def get_summary(db: Session) -> dict[str, int]:
    total = db.query(func.count(Demand.id)).scalar() or 0
    pendentes = (
        db.query(func.count(Demand.id))
        .filter(Demand.status == DemandStatus.PENDENTE)
        .scalar()
        or 0
    )
    em_andamento = (
        db.query(func.count(Demand.id))
        .filter(Demand.status == DemandStatus.EM_ANDAMENTO)
        .scalar()
        or 0
    )
    concluidas = (
        db.query(func.count(Demand.id))
        .filter(Demand.status == DemandStatus.CONCLUIDA)
        .scalar()
        or 0
    )
    return {
        "total": total,
        "pendentes": pendentes,
        "em_andamento": em_andamento,
        "concluidas": concluidas,
    }


def total_pages(total: int, page_size: int) -> int:
    if total == 0:
        return 0
    return math.ceil(total / page_size)
