"""Wastree Research Survey endpoints. Stored in Mongo (survey_responses, survey_started), separate from the
front-end demo data. No IP, user agent or personal data is stored. Results need SURVEY_RESULTS_KEY."""
import hmac
import os
import re
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from lib.db import db
from models.survey import ResultsOut, ResultsRequest, SurveyResponse, SurveyStart, SurveyStartOut, SurveyStarted, SurveySubmit, SurveySubmitOut

router = APIRouter(prefix="/survey", tags=["survey"])

MIN_SECONDS = 60
MAX_TEXT = 300
KEY_RE = re.compile(r"^[A-Za-z0-9_]{1,40}$")


def _clean_src(src: str | None) -> str | None:
    if not src:
        return None
    s = re.sub(r"[^a-z0-9_-]", "", src.lower())[:40]
    return s or None


def _validate_answers(answers: dict) -> None:
    if len(answers) > 120:
        raise HTTPException(422, "Too many answers")
    for k, v in answers.items():
        if not KEY_RE.match(k):
            raise HTTPException(422, f"Bad question id {k}")
        vals = v if isinstance(v, list) else list(v.values()) if isinstance(v, dict) else [v]
        if len(vals) > 30:
            raise HTTPException(422, f"Too many values for {k}")
        for x in vals:
            if isinstance(x, str) and len(x) > MAX_TEXT:
                raise HTTPException(422, f"Answer {k} is longer than {MAX_TEXT} characters")
    if answers.get("A1") == "under_18":
        raise HTTPException(422, "Respondents must be 18 or older")


@router.post("/start", response_model=SurveyStartOut)
async def survey_start(body: SurveyStart):
    await db.survey_started.insert_one({"started_at": datetime.now(timezone.utc).isoformat(), "src": _clean_src(body.src), "device": body.device})
    return SurveyStartOut()


@router.post("/submit", response_model=SurveySubmitOut)
async def survey_submit(body: SurveySubmit):
    if body.website.strip():
        raise HTTPException(400, "Submission rejected")
    if body.duration_seconds < MIN_SECONDS:
        raise HTTPException(422, "Submission was completed too quickly")
    _validate_answers(body.answers)
    doc = SurveyResponse(
        response_id=str(uuid.uuid4()), submitted_at=datetime.now(timezone.utc).isoformat(), segment=body.segment,
        answers=body.answers, duration_seconds=body.duration_seconds, src=_clean_src(body.src), device=body.device,
        survey_version=body.survey_version,
    )
    await db.survey_responses.insert_one(doc.model_dump())
    return SurveySubmitOut(response_id=doc.response_id)


@router.post("/results", response_model=ResultsOut)
async def survey_results(body: ResultsRequest):
    expected = os.environ.get("SURVEY_RESULTS_KEY", "")
    if not expected or not hmac.compare_digest(body.key.encode(), expected.encode()):
        raise HTTPException(401, "Invalid access key")
    responses = await db.survey_responses.find({}, {"_id": 0}).sort("submitted_at", -1).to_list(20000)
    started = await db.survey_started.find({}, {"_id": 0, "started_at": 1, "src": 1}).to_list(50000)
    return ResultsOut(responses=[SurveyResponse(**r) for r in responses], started=[SurveyStarted(**s) for s in started])
