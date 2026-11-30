# SURVEY_NOTES (Wastree Research Survey v1)

## Stack
- Frontend: React 19 + Vite + TypeScript, Tailwind v4, TanStack Query, Recharts (already in the project).
- Backend: FastAPI + MongoDB (motor), routes on `api_router` under `/api`.

## Where responses are stored
- MongoDB collection `survey_responses`: response_id (UUID), submitted_at, segment (b2c | b2b | collector), answers (JSON keyed by
  question ID, snake_case option codes), duration_seconds, src, device (mobile/desktop from screen width), survey_version "v1".
- MongoDB collection `survey_started`: started_at, src, device (no answers), used for the completion rate.
- Completely separate from the front-end demo data (localStorage) and unaffected by "Reset demo data".
- No name, email, phone, company, address, PIN, exact age, DOB, photo, IP, user agent or location is asked for or stored.
- Spam control: hidden honeypot field `website`; the API rejects submissions under 60 seconds. Under-18 answers end the survey and nothing is sent.
- Results: `POST /api/survey/results` with the access key in `SURVEY_RESULTS_KEY` (backend/.env). Wrong key returns 401. No public read API.

## New files
- `frontend/src/survey/questions.json`: every question, code, label, type, required flag, branching rule (showIf, hideIf, variants,
  terminate) and Hindi labels for the collector path. Edit wording here. Generated once by `scripts/gen_survey.py`.
- `frontend/src/survey/engine.ts` (types mirroring the Pydantic models, branching and validation), `SurveyLayout.tsx` (minimal layout,
  noindex and Open Graph tags), `SurveyPage.tsx` (/form), `SurveyResults.tsx` (/form/results).
- `backend/models/survey.py`, `backend/routers/survey.py`.
- `frontend/public/robots.txt` (Disallow: /form) and `frontend/public/sitemap.xml` (public pages only, no /form routes).

## Existing files touched (routing/config only)
- `frontend/src/App.tsx`: two routes added outside the site layout; Guided Demo not rendered on /form routes.
- `backend/server.py`: one line folds the survey router into `api_router`. `backend/lib/db.py`: index entries. `backend/.env`: SURVEY_RESULTS_KEY.
- No existing page, component, data file, header, footer or Guided Demo step was changed. /form is linked from nowhere.

## Known limits
- WhatsApp/LinkedIn link previews read the static index.html (they do not run JavaScript). The survey's own title and Open Graph tags
  are set in the page head while it is open, but shared-link cards may show the site's default preview until server-side tags are added.
- Thank-you share links use https://wastree.com/form?src=referral as requested; they work once wastree.com points to this app.
