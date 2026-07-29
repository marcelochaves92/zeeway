from typing import Annotated

from fastapi import APIRouter, HTTPException, Path, Query, status

from app import crud
from app.database import DbDep
from app.models import DemandStatus
from app.schemas import (
    DemandCreate,
    DemandListResponse,
    DemandResponse,
    DemandStatusUpdate,
    DemandSummary,
    DemandUpdate,
)

router = APIRouter(prefix="/api/demands", tags=["demands"])


@router.get("/summary", response_model=DemandSummary)
def get_demands_summary(db: DbDep) -> DemandSummary:
    summary = crud.get_summary(db)
    return DemandSummary(**summary)


@router.get("", response_model=DemandListResponse)
def list_demands(
    db: DbDep,
    status_filter: Annotated[DemandStatus | None, Query(alias="status")] = None,
    requester: Annotated[str | None, Query()] = None,
    impact: Annotated[int | None, Query(ge=1, le=5)] = None,
    search: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> DemandListResponse:
    items, total = crud.list_demands(
        db,
        status=status_filter,
        requester=requester,
        impact=impact,
        search=search,
        page=page,
        page_size=page_size,
    )
    return DemandListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=crud.total_pages(total, page_size),
    )


@router.post("", response_model=DemandResponse, status_code=status.HTTP_201_CREATED)
def create_demand(demand_in: DemandCreate, db: DbDep) -> DemandResponse:
    return crud.create_demand(db, demand_in)


@router.get("/{demand_id}", response_model=DemandResponse)
def get_demand(
    demand_id: Annotated[int, Path(ge=1)],
    db: DbDep,
) -> DemandResponse:
    demand = crud.get_demand(db, demand_id)
    if not demand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demanda não encontrada",
        )
    return demand


@router.put("/{demand_id}", response_model=DemandResponse)
def update_demand(
    demand_id: Annotated[int, Path(ge=1)],
    demand_in: DemandUpdate,
    db: DbDep,
) -> DemandResponse:
    demand = crud.get_demand(db, demand_id)
    if not demand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demanda não encontrada",
        )
    return crud.update_demand(db, demand, demand_in)


@router.patch("/{demand_id}/status", response_model=DemandResponse)
def update_demand_status(
    demand_id: Annotated[int, Path(ge=1)],
    status_in: DemandStatusUpdate,
    db: DbDep,
) -> DemandResponse:
    demand = crud.get_demand(db, demand_id)
    if not demand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demanda não encontrada",
        )
    return crud.update_demand_status(db, demand, status_in.status)


@router.delete("/{demand_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_demand(
    demand_id: Annotated[int, Path(ge=1)],
    db: DbDep,
) -> None:
    demand = crud.get_demand(db, demand_id)
    if not demand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demanda não encontrada",
        )
    crud.delete_demand(db, demand)
