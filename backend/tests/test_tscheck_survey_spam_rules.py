"""Backend-only check: honeypot and minimum-duration spam rules on POST /api/survey/submit."""


def base_answers():
    return {"S1": "b2c", "A1": "25_34", "A2": "mumbai"}


def test_honeypot_filled_rejected(client):
    body = {
        "segment": "b2c",
        "answers": base_answers(),
        "duration_seconds": 120,
        "src": None,
        "device": "mobile",
        "survey_version": "v1",
        "website": "http://spambot.example",
    }
    r = client.post("/survey/submit", json=body)
    assert r.status_code == 400, r.text


def test_too_fast_duration_rejected(client):
    body = {
        "segment": "b2c",
        "answers": base_answers(),
        "duration_seconds": 5,
        "src": None,
        "device": "mobile",
        "survey_version": "v1",
        "website": "",
    }
    r = client.post("/survey/submit", json=body)
    assert r.status_code == 422, r.text


def test_valid_submission_accepted(client):
    body = {
        "segment": "b2c",
        "answers": base_answers(),
        "duration_seconds": 90,
        "src": "tscheck-spam-rules",
        "device": "mobile",
        "survey_version": "v1",
        "website": "",
    }
    r = client.post("/survey/submit", json=body)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "response_id" in data and data["response_id"]
