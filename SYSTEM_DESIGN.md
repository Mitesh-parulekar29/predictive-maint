# System Design — Predictive Maintenance for Industrial Equipment

> **Document status:** Architecture of the repository as supplied (6 December 2026).  
> This document describes the implemented application. It distinguishes current capabilities from future production extensions.

## 1. System overview

The application is a web-based predictive-maintenance screening system for small and medium-sized manufacturing environments. An operator enters machine metadata and sensor/maintenance readings through the React interface or its guided assistant. The Flask API validates the payload, runs a locally loaded preprocessing pipeline and XGBoost classifier, derives a risk category and contributing factors, then persists the prediction and any qualifying alert in MongoDB. The dashboard, history, reports and alert views read the saved records through the API.

**Important scope clarification:** the repository currently implements request/response prediction from manually entered readings. It does not currently contain an IoT gateway, message broker, streaming ingestion service, or continuous sensor polling pipeline. Those are possible future extensions, not part of the deployed architecture described here.

## 2. Architecture at a glance

```mermaid
flowchart TB
    OP[Factory operator / administrator]
    subgraph CLIENT[Frontend — React 18 + Vite]
      UI[Pages: Login, Dashboard, Predict Failure, History, Reports, Settings, Users]
      CHAT[Guided assistant — rule-based 16-step Q&A]
      STATE[React contexts: Auth, Units, Alerts]
      API_CLIENT[Axios API client + JWT interceptors]
      UI --> STATE
      CHAT --> API_CLIENT
      UI --> API_CLIENT
    end

    subgraph SERVER[Backend — Python Flask REST API]
      ROUTES[Route blueprints]
      CTRL[Controllers]
      SVC[Services / business logic]
      VALID[Input validation and normalization]
      ML[ML inference service]
      ALERT[Alert service]
      REPO[MongoDB repositories]
      ROUTES --> CTRL --> SVC
      SVC --> VALID --> ML
      SVC --> ALERT
      SVC --> REPO
    end

    subgraph DATA[Persistence and ML artifacts]
      DB[(MongoDB Atlas / MongoDB\nusers, refresh_tokens, machines,\npredictions, alerts, settings)]
      ART[Local trained artifacts\npreprocessor.pkl\nxgboost_model.pkl\nmodel_config.json\nfeature_ranges.json]
    end

    OP --> CLIENT
    API_CLIENT <-->|HTTPS / JSON REST| ROUTES
    ML --> ART
    REPO <--> DB
```

### Technology stack

| Layer | Technology in repository | Responsibility |
|---|---|---|
| Web client | React 18, Vite, React Router | UI, navigation and user interaction |
| Styling and visualization | Tailwind CSS, Recharts, Lucide React | Responsive layout, charts and icons |
| HTTP client | Axios | REST calls, bearer token and refresh handling |
| API | Python Flask, Flask-CORS | REST endpoints and application lifecycle |
| Authentication | Flask-JWT-Extended | Access/refresh JWT flow |
| Rate limiting | Flask-Limiter | Request throttling |
| Database | MongoDB via PyMongo | Users, machines, predictions, alerts, settings and refresh-token records |
| ML | XGBoost, pandas, NumPy, scikit-learn preprocessing, joblib | Feature transformation, inference and model explanation |
| Tests | pytest | API, repository, workflow and security tests |

## 3. Main application components

### 3.1 Frontend

The React application is organized around pages, reusable components, contexts, hooks and API service modules.

- **Pages:** Login, Register, Dashboard, Predict Failure, Machine History, Reports, Settings, Users and Not Found.
- **Prediction UI:** supports a structured form and a guided assistant. The assistant asks one question at a time and uses deterministic parsing/validation; it is not an LLM chatbot.
- **Dashboard:** displays registered/monitored machine summaries, health categories and recent activity.
- **History and reports:** retrieve persisted prediction records, support filters/pagination and export views.
- **Alerts:** alert context polls the API; alert toast and alert bell expose warning/critical events and acknowledgement/resolution actions.
- **Contexts:** `AuthContext`, `UnitContext` and `AlertContext` share authentication, temperature display units and alert state.
- **API services:** separate modules call the backend for auth, predictions, dashboard, history, alerts, reports, settings and users.

The Axios client attaches an in-memory access token as a bearer token. On a 401 response it attempts a single refresh flow using the refresh cookie, then retries the original request. The refresh request is de-duplicated while one is already in progress.

### 3.2 Backend

The Flask app uses an application factory (`create_app`) and registers route blueprints. The backend follows a layered structure:

1. **Routes** map HTTP paths and methods to controller functions.
2. **Controllers** parse requests, invoke services and return JSON/status codes.
3. **Services** implement authentication, prediction orchestration, alert rules, reporting and dashboard logic.
4. **Validation/utilities** validate fields, normalize values and serialize database records.
5. **Model repositories** perform MongoDB reads/writes.
6. **ML package** loads artifacts once and performs inference.

The backend initializes CORS, JWT, rate limiting, MongoDB and the ML model at application startup. The health endpoint reports API, database and model readiness; the API can start in a degraded database state if MongoDB is unavailable, but database-dependent operations cannot complete.

### 3.3 Machine-learning subsystem

The current inference pipeline is:

1. Receive a JSON payload containing machine metadata and model input features.
2. Validate and clean the payload using the backend's canonical feature contract.
3. Build a one-row pandas DataFrame in the expected feature order.
4. Transform the row with the saved `preprocessor.pkl`.
5. Run `xgboost_model.pkl` and read the positive-class probability.
6. Compare the probability with the medium/high thresholds in `model_config.json`.
7. Return a `LOW`, `MEDIUM` or `HIGH` risk result, recommendation and up to three positive XGBoost contribution factors.
8. Compare numeric values with `feature_ranges.json` and record out-of-training-range observations.
9. Persist the prediction; create an alert for `MEDIUM` or `HIGH` risk.

The model and feature ranges are cached in process memory after startup. The artifacts must remain compatible with the feature schema and library versions used to train them.

**Interpretation:** the returned failure probability is a model screening score, not a guaranteed failure forecast. Recommendations are decision-support guidance and should be reviewed by qualified maintenance personnel.

## 4. Prediction sequence

```mermaid
sequenceDiagram
    actor Operator
    participant React as React UI / Guided Assistant
    participant API as Flask API
    participant Validator as Input Validator
    participant Model as Preprocessor + XGBoost
    participant DB as MongoDB
    participant Alerts as Alert Service

    Operator->>React: Enter machine and sensor values
    React->>API: POST prediction JSON (JWT when authenticated)
    API->>Validator: Validate and normalize features
    Validator-->>API: Clean feature object
    API->>Model: Transform row and predict_proba
    Model-->>API: Probability, risk, top contributing factors
    API->>API: Apply thresholds and training-range checks
    API->>DB: Insert prediction and metadata
    alt Risk is MEDIUM or HIGH
        API->>Alerts: Create warning/critical alert
        Alerts->>DB: Insert alert
    else Risk is LOW
        API->>API: No alert record created
    end
    API-->>React: Prediction result, recommendation and IDs
    React-->>Operator: Show risk, probability, explanation and guidance
```

## 5. Data design

MongoDB is the system of record. The following are the principal document types reflected by the repository's models and services.

### 5.1 Collections

| Collection | Main fields / purpose |
|---|---|
| `users` | Username, normalized email, full name, password hash, role (`admin`/`operator`), account status and approval metadata |
| `refresh_tokens` | Hashed refresh-token identifier/metadata used by the authentication workflow |
| `machines` | Machine identifier, descriptive/type information and machine metadata |
| `predictions` | Machine ID, input snapshot, failure probability, risk, status, recommendation, top factors, range observations, timestamp and creator |
| `alerts` | Machine ID, related prediction ID, severity, title/description, acknowledged/resolved flags and actor/timestamps |
| `settings` | User/application preferences managed through settings services |

### 5.2 Relationships

```mermaid
erDiagram
    USERS ||--o{ PREDICTIONS : creates
    MACHINES ||--o{ PREDICTIONS : screened_by
    PREDICTIONS ||--o| ALERTS : may_generate
    USERS ||--o{ ALERTS : acknowledges_or_resolves
    USERS ||--o{ REFRESH_TOKENS : owns
    USERS ||--o{ SETTINGS : configures
```

`prediction_id` in an alert links the alert to the prediction that caused it. Machine records are associated through `machine_id`. The diagrams show logical relationships; MongoDB stores documents rather than enforcing SQL-style foreign keys.

### 5.3 Indexing

The repositories create indexes for common access patterns, including unique user username/email, user status, prediction chronology and machine chronology, alert chronology, alert acknowledgement/resolution state, and alert machine ID.

## 6. API boundary

The frontend communicates with the Flask backend using JSON over REST. Route blueprints are separated by domain:

| API domain | Responsibility |
|---|---|
| Authentication | Registration, login, refresh, logout and current-user session |
| Users | User listing, approval/status and role administration |
| Machines | Machine registration and machine listing/management |
| Predictions | Health checks and model prediction |
| History | Prediction history, filters, sorting, pagination and detail retrieval |
| Alerts | List, acknowledge and resolve alerts |
| Dashboard | Aggregated machine/prediction health metrics and recent activity |
| Reports | Summary/report data and export support |
| Settings | Profile and user preferences |

The exact URL and request/response contract should be taken from the route/controller source files when integrating another client. The prediction contract is defined by `backend/app/utils/validators.py`; the frontend mirrors its field names in `frontend/src/utils/predictionFields.js`. Keep these contracts synchronized.

## 7. Security and access control

Current repository mechanisms include:

- Password hashing through Werkzeug security utilities; plaintext passwords are not stored.
- JWT access and refresh tokens with a 15-minute access-token lifetime and 7-day refresh-token lifetime in configuration.
- Refresh token cookie configured as `httpOnly` by the JWT extension, with a restricted `/api/auth` path and configurable `Secure` flag.
- Role-aware frontend routing for administrator-only user management, with backend authorization checks also required for protected operations.
- CORS restricted to configured frontend origins.
- Flask-Limiter rate limiting.
- Input validation, centralized HTTP error handling and CSV formula-injection mitigation for exported string values.
- Secrets and database credentials supplied through environment variables, not committed source files.

**Deployment hardening before public production use:** set strong unique secrets; enable HTTPS and `JWT_COOKIE_SECURE=true`; review cookie/CSRF settings and refresh-token revocation behavior; enforce authorization and per-user/tenant data scoping in every backend query; use a persistent rate-limit store for multi-instance deployment; restrict database network access; and avoid returning internal exception details to clients.

## 8. Deployment view

```mermaid
flowchart LR
    B[Browser] -->|HTTPS| HOST[Frontend static hosting\nVite build output]
    B -->|HTTPS JSON API| API[Flask API process\nWSGI server]
    API -->|TLS MongoDB connection| M[(MongoDB Atlas)]
    API -->|Local mounted artifacts| MODEL[trained_models directory]
```

For local development, the repository contains a Vite frontend and a separate Flask backend. Configure the frontend API base URL and backend environment variables for the chosen environment. In production, serve the Flask app through a production WSGI server behind a reverse proxy; do not use Flask's development server as the public server. Keep model artifacts available to the API process and protect database/network credentials.

### Configuration variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection URI |
| `MONGODB_DB` | Database name (defaults to `predictx`) |
| `JWT_SECRET_KEY` | Signing key for JWTs |
| `JWT_COOKIE_SECURE` | Enables secure refresh cookie in HTTPS deployments |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins |
| `MONGO_CONNECT_TIMEOUT_MS` | MongoDB connection timeout |
| `RATELIMIT_STORAGE_URI` | Rate-limit storage backend |
| `VITE_API_URL` | Frontend API base URL |

Never commit `.env` files, credentials, private keys or production secrets.

## 9. Reliability, performance and observability

- The ML model is loaded once per backend process rather than reloaded for each prediction.
- Health checks report database connectivity and model load state.
- MongoDB indexes support the principal history and alert queries.
- History and alert endpoints use pagination to bound response sizes.
- Prediction inference is synchronous and designed for a single reading per request.
- Backend tests are organized into health, repositories, authentication/users, predictions/alerts, dashboard/history/machines, reports/settings/profile and security/error-handling phases.

For production, add structured request logs with correlation IDs, latency/error metrics, model version in each prediction record, database backups, alert-delivery monitoring and load tests. Avoid logging credentials, tokens or sensitive user data.

## 10. Current limitations and recommended next steps

These items are not represented as already implemented:

1. **Real sensor ingestion:** add an authenticated edge gateway or device adapter, message broker (for example MQTT), and a validated ingestion worker if continuous monitoring is required.
2. **Time-series storage:** store timestamped sensor samples separately from prediction snapshots; define retention and aggregation policies.
3. **Scheduled/streaming inference:** run inference on incoming windows or scheduled batches, with deduplication/cooldown rules to prevent alert storms.
4. **Alert delivery:** add an explicit notification channel (email/SMS/push) and retry/dead-letter handling if operators must be notified outside the web UI.
5. **Tenant isolation:** enforce factory/organization ownership in every database query before onboarding multiple factories.
6. **Model lifecycle:** track model version, training dataset/version, evaluation metrics, drift and rollback procedure.
7. **Assistant evolution:** current guided assistant is deterministic. If a natural-language AI assistant is introduced, place it behind a server-side service boundary and never let it bypass validation, authorization or the prediction API.

## 11. Repository map

```text
backend/
  app/
    controllers/   # HTTP request handlers
    routes/        # Flask blueprints
    services/      # Business workflows
    models/        # MongoDB repositories
    ml/            # Model loading, preprocessing, inference, training
    utils/         # Validation and shared helpers
    config.py      # Environment-based configuration
  trained_models/  # Serialized model and preprocessing artifacts
  tests/           # Backend automated tests
frontend/
  src/
    pages/         # Route-level screens
    components/    # Reusable UI and feature components
    context/       # Authentication, units and alerts state
    services/      # Axios API service modules
    hooks/         # Shared React hooks
    utils/         # Formatting and prediction field contract
docs/
  SYSTEM_DESIGN.md # This document
```

## 12. Design summary

The current system is a **React client + Flask REST API + MongoDB + in-process XGBoost inference** architecture. It supports authenticated operator workflows, manual/guided sensor input, explainable risk screening, persisted prediction history, dashboard/report views and warning/critical alerts. Continuous industrial telemetry and autonomous maintenance workflows require the additional ingestion, streaming, notification and operational components listed above.
