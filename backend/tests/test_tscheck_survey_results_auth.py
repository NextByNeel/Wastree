"""Backend-only check: POST /api/survey/results authorization with SURVEY_RESULTS_KEY."""
import os

CORRECT_KEY = os.environ.get("SURVEY_RESULTS_KEY", "GhADr-DNqylB0zWhc6RFE8Rz")


def test_wrong_key_rejected(client):
    r = client.post("/survey/results", json={"key": "totally-wrong-key"})
    assert r.status_code == 401, r.text


def test_correct_key_returns_data(client):
    r = client.post("/survey/results", json={"key": CORRECT_KEY})
    assert r.status_code == 200, r.text
    data = r.json()
    assert "responses" in data and "started" in data
    assert isinstance(data["responses"], list)
    assert isinstance(data["started"], list)
