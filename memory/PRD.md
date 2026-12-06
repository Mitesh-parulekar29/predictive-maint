# PRD: Maintenance (AI Predictive Maintenance frontend)

## Original problem statement
React + Vite + Tailwind + Recharts + Lucide + Axios + React Router frontend for "Maintenance", an AI predictive maintenance web app for small and medium manufacturers. The backend is a separate Flask API (the user uploaded it); do not build backend code and do not fake data. It includes the auth flow with an in-memory access token, an httpOnly refresh cookie and a 401 refresh interceptor, a °C/K UnitContext, these pages: Login, Register, Dashboard, Predict Failure, Machine History, Reports, Settings, plus alerts (toast and bell) and a floating assistant with guided analysis. Work is delivered in 8 phases, and I stop after each one for approval. (The full original prompt is in the chat history.)

## User choices
- Add machine: dialog on the Dashboard
- Admin approvals: separate Users page (admin only)
- Preview data: the user's uploaded Flask backend, running unchanged

## Architecture
- /app/frontend: Vite (port 3000; `yarn start`), Tailwind v3 tokens, with Vite proxying /predict to the backend
- /app/backend: the user's Flask app (app/, run.py, trained_models), served through a2wsgi in server.py on 8001, with MongoDB db `predictx` on the local mongo
- .env has VITE_API_URL=http://localhost:5001 (user local); .env.local sets the preview URL

## Implemented
- 2026-12-06: Phase 1 + 2. Layout (sidebar/drawer, header with unit toggle and avatar menu), routing, protected/admin routes, AuthContext, axios interceptor, Login/Register against the real API, unit saved via PUT /api/settings, placeholder empty-state pages, Users page (admin only)

## Open contract questions (blocking Phase 3+)
- /predict expects 16 fields (Machine_Type from 33 types, Temperature_C, Vibration, etc.), not the 6 AI4I fields in the brief
- The API uses Celsius, not Kelvin
- dashboard_refresh accepts 5–3600 s, so there is no "Off" value
- Reports have no avg tool wear; weekly_volume/results_by_category shapes come from report_service.py

## Backlog
- P0: Phase 3 Predict Failure (after contract answers), Phase 4 Dashboard + Add machine dialog
- P1: Phase 5 History, Phase 6 Reports/Settings/Users/Alerts
- P2: Phase 7 Assistant, Phase 8 polish
