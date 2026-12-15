from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

# handles input validation and defines what data the api accepts and returns


class SolveCreate(BaseModel):
    time: float = Field(gt=0, allow_inf_nan=False)
    penalty: Literal["None", "+2", "DNF"] = "None"
    scramble: str | None = Field(default=None, max_length=500)
    notes: str | None = Field(default=None, max_length=500)


class SolveResponse(SolveCreate):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
