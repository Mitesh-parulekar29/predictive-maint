# PRD: Maintenance (AI Predictive Maintenance frontend)

## Original problem statement
A React + Vite + Tailwind + Recharts + Lucide + Axios + React Router frontend for "Maintenance", an AI predictive maintenance web app for small and medium manufacturers. The backend is a separate Flask API that the user uploaded. Do not build backend code and do not fake data. The brief covers:
- An auth flow with the access token in memory, a refresh token in an httpOnly cookie, and an interceptor that refreshes on 401
- A °C/K UnitContext
- Pages: Login, Register, Dashboard, Predict Failure, Machine History, Reports, Settings
- AlertToast and AlertBell
- A FloatingAssistant with guided analysis

The full original prompt is in the chat history.

## User choices
- Add machine: dialog on the Dashboard
- Admin approvals: a separate Users page (admin only)
- Preview: runs the user's uploaded Flask backend unchanged
- Then: "Do all phases" (3–8)

## Assumptions (the user didn't answer the contract questions)
- The prediction form and the guided assistant use the API's real 16 inputs, not the brief's 6 AI4I fields
- The API uses Celsius, so K input is converted to °C before sending
- Auto-refresh "Off" is stored in localStorage, since the API only accepts 5–3600 s
- Reports show the API's averages: temperature, operational hours, vibration
- The API doesn't publish training ranges, so a field shows its range only after a prediction flags it

## Architecture
- /app/frontend: Vite on port 3000 (`yarn start`). The Vite proxy forwards `^/predict$` to the backend. The page route is /predict-failure, so it doesn't collide with the API path.
- /app/backend: the user's Flask app, served through a2wsgi in server.py on port 8001. MongoDB database `predictx`.

## Implemented
- 2026-12-06: Phases 1+2 (layout, auth, routing)
- 2026-12-06: Phases 3–8:
  - Predict Failure with its result panel
  - Dashboard with stats, donut chart, recent activity, Add machine dialog and auto-refresh
  - History with filters, sorting, pagination, CSV export and a details modal
  - Reports with KPIs, chart, bars, averages and CSV/PDF download
  - Settings: profile, notification toggles, unit, auto-refresh
  - Users page: approve, disable, enable, change role, with confirmations
  - Alerts: polling, toasts and a bell with acknowledge/resolve
  - Rule-based assistant with 16-question guided analysis
  - 404 page, error banners, mobile drawer

## Backlog
- P1: Confirm the input contract (6 vs 16 fields) and adjust the form and assistant
- P1: Machine list with edit/delete (the API supports it; there's no UI yet)
- P2: Partial machine-ID search (the backend does an exact match), dashboard activity rows that link to details, an error boundary, guarding against out-of-order list responses
- Backend (user's code): scope data per user, revoke tokens on logout, a training-range endpoint, include unit and vibration in exports
