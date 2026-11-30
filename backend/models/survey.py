"""Wastree Research Survey models (v1). Anonymous: no personal or identifying fields exist."""
from typing import Literal, Optional, Union

from pydantic import BaseModel, Field

Answer = Union[str, int, float, list[str], dict[str, Union[str, int]]]
Segment = Literal["b2c", "b2b", "collector"]
Device = Literal["mobile", "desktop"]


class SurveyStart(BaseModel):
    src: Optional[str] = Field(default=None, max_length=40)
    device: Device = "mobile"


class SurveyStartOut(BaseModel):
    ok: bool = True


class SurveySubmit(BaseModel):
    segment: Segment
    answers: dict[str, Answer]
    duration_seconds: int = Field(ge=0, le=86400)
    src: Optional[str] = Field(default=None, max_length=40)
    device: Device = "mobile"
    survey_version: Literal["v1"] = "v1"
    website: str = ""  # honeypot, must stay empty


class SurveySubmitOut(BaseModel):
    response_id: str


class SurveyResponse(BaseModel):
    response_id: str
    submitted_at: str
    segment: Segment
    answers: dict[str, Answer]
    duration_seconds: int
    src: Optional[str] = None
    device: Device
    survey_version: str


class SurveyStarted(BaseModel):
    started_at: str
    src: Optional[str] = None


class ResultsRequest(BaseModel):
    key: str = Field(max_length=200)


class ResultsOut(BaseModel):
    responses: list[SurveyResponse]
    started: list[SurveyStarted]
