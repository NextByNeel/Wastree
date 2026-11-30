"""Backend-only check: /api/survey/submit rejects respondents who report being under 18 (A1=under_18)."""


def test_under_18_answer_rejected():
    import httpx
    with httpx.Client(base_url="http://localhost:8001/api", timeout=30.0) as client:
        body = {
            "segment": "b2c",
            "answers": {"S1": "b2c", "A1": "under_18"},
            "duration_seconds": 90,
            "src": "tscheck-under18",
            "device": "mobile",
            "survey_version": "v1",
            "website": "",
        }
        r = client.post("/survey/submit", json=body)
        assert r.status_code == 422, r.text
        assert "18" in r.json().get("detail", "")
