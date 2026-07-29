from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models import DemandStatus


def calculate_priority(impact: int, urgency: int) -> int:
    return (impact * 2) + urgency


class DemandBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    requester: str = Field(min_length=1, max_length=100)
    impact: int = Field(ge=1, le=5)
    urgency: int = Field(ge=1, le=5)

    @field_validator("title", "description", "requester")
    @classmethod
    def strip_whitespace(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Campo não pode ser vazio")
        return stripped


class DemandCreate(DemandBase):
    pass


class DemandUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, min_length=1)
    requester: str | None = Field(default=None, min_length=1, max_length=100)
    impact: int | None = Field(default=None, ge=1, le=5)
    urgency: int | None = Field(default=None, ge=1, le=5)
    status: DemandStatus | None = None

    @field_validator("title", "description", "requester")
    @classmethod
    def strip_whitespace(cls, value: str | None) -> str | None:
        if value is None:
            return value
        stripped = value.strip()
        if not stripped:
            raise ValueError("Campo não pode ser vazio")
        return stripped


class DemandStatusUpdate(BaseModel):
    status: DemandStatus


class DemandResponse(DemandBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: DemandStatus
    priority: int
    created_at: datetime
    updated_at: datetime


class DemandListResponse(BaseModel):
    items: list[DemandResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class DemandSummary(BaseModel):
    total: int
    pendentes: int
    em_andamento: int
    concluidas: int
