# Predictive Maintenance for Industrial Equipment

A web-based predictive-maintenance application that helps factory operators assess machine failure risk from operating and sensor readings. The application combines a React dashboard, a Flask REST API, an XGBoost inference pipeline, and MongoDB persistence.

> **Project scope:** The current repository supports operator-entered readings through a prediction form and guided, one-question-at-a-time assistant. It performs synchronous predictions and stores prediction history and alerts. Direct IoT telemetry ingestion and continuous sensor streaming are not currently implemented.

## Contents

- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the repository](#1-clone-the-repository)
  - [2. Configure the backend](#2-configure-the-backend)
  - [3. Install and run the backend](#3-install-and-run-the-backend)
  - [4. Configure and run the frontend](#4-configure-and-run-the-frontend)
  - [5. Create an initial user](#5-create-an-initial-user)
- [How Prediction Works](#how-prediction-works)
- [Risk Categories](#risk-categories)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Security Notes](#security-notes)
- [System Design Documentation](#system-design-documentation)
- [Limitations and Future Scope](#limitations-and-future-scope)
- [Disclaimer](#disclaimer)

## Key Features

- **Machine risk prediction:** Uses a saved preprocessing pipeline and XGBoost classifier to estimate failure risk from the submitted feature values.
- **Guided prediction assistant:** Collects machine readings through a guided, one-question-at-a-time interface. The current assistant uses application logic and validation; it is not an LLM-based chatbot.
- **Machine dashboard:** Presents machine and prediction summaries, health indicators, charts, and recent activity.
- **Explainable results:** Displays the model's risk estimate, contributing factors, out-of-range observations, and maintenance guidance.
- **Prediction history:** Stores prediction snapshots and provides history, filtering, and detail views.
- **Alert management:** Creates alerts for medium- and high-risk predictions and supports acknowledgement/resolution workflows.
- **Authentication and roles:** Provides login/registration and role-aware access for administrators and operators.
- **Reports and preferences:** Includes report views, profile/preferences, and temperature-unit settings.

## System Architecture

```mermaid
flowchart TB
    USER[Factory operator / administrator]

    subgraph FRONTEND[Frontend — React + Vite]
        PAGES[Dashboard, Prediction, History, Reports, Settings, Users]
        ASSISTANT[Guided prediction assistant]
        API_CLIENT[Axios API client]
        PAGES --> API_CLIENT
        ASSISTANT --> API_CLIENT
    end

    subgraph BACKEND[Backend — Flask REST API]
        ROUTES[API routes]
        SERVICES[Controllers and services]
        VALIDATION[Input validation]
        INFERENCE[Preprocessing + XGBoost inference]
        ALERTS[Alert workflow]
        ROUTES --> SERVICES --> VALIDATION --> INFERENCE
        SERVICES --> ALERTS
        SERVICES --> DB_ACCESS[MongoDB repositories]
    end

    DB[(MongoDB)]
    MODEL[(Saved ML artifacts)]

    USER --> FRONTEND
    API_CLIENT <-->|JSON over HTTP/HTTPS| ROUTES
    INFERENCE --> MODEL
    DB_ACCESS <--> DB
```

The frontend communicates with the backend over REST. The backend validates the submitted features, runs model inference, stores the prediction in MongoDB, and creates an alert when the configured risk category requires one.

For the detailed component diagram, prediction sequence, data model, deployment view, and security notes, see [`docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md).

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| UI and charts | Tailwind CSS, Recharts, Lucide React |
| API communication | Axios |
| Backend | Python, Flask, Flask-CORS |
| Authentication | Flask-JWT-Extended |
| Rate limiting | Flask-Limiter |
| Database | MongoDB, PyMongo |
| Machine learning | XGBoost, pandas, NumPy, scikit-learn, joblib |
| Testing | pytest |

## Repository Structure

```text
predictive-maint-main/
├── backend/
│   ├── app/
│   │   ├── controllers/     # HTTP request handlers
│   │   ├── ml/               # Model loading, preprocessing and inference
│   │   ├── models/           # MongoDB data access/models
│   │   ├── routes/           # Flask API blueprints
│   │   ├── services/         # Application and business logic
│   │   ├── utils/            # Validation and shared helpers
│   │   ├── config.py         # Environment-based configuration
│   │   └── __init__.py       # Flask application factory
│   ├── trained_models/       # Saved model and preprocessing artifacts
│   ├── tests/                # Backend tests
│   ├── flask_requirements.txt
│   └── run.py                # Backend development entry point
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI and feature components
│   │   ├── context/          # Authentication, units and alerts state
│   │   ├── hooks/            # Shared React hooks
│   │   ├── pages/            # Application pages
│   │   ├── services/         # Axios API service modules
│   │   └── utils/            # Formatting and prediction fields
│   └── package.json
├── docs/
│   └── SYSTEM_DESIGN.md
└── README.md
```

## Prerequisites

Install the following before running the application:

- Git
- Python 3.10 or later
- Node.js (LTS recommended) and npm
- A MongoDB database (local MongoDB or MongoDB Atlas)

The backend requires a reachable MongoDB instance for database-backed features. The trained model artifacts are included under `backend/trained_models/`.

## Getting Started

Open two terminals from the repository root: one for the backend and one for the frontend.

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd predictive-maint-main
```

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with your repository's clone URL.

### 2. Configure the backend

Create a file named `.env` inside the `backend/` directory:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority
MONGODB_DB=predictx

JWT_SECRET_KEY=replace_with_a_long_random_secret
JWT_COOKIE_SECURE=false

CORS_ORIGIN=http://localhost:5173
MONGO_CONNECT_TIMEOUT_MS=3000
RATELIMIT_STORAGE_URI=memory://
```

For a local MongoDB installation, set `MONGODB_URI` to your local connection URI instead.

**Important:**
- Replace all placeholders with your own values.
- Do not commit `backend/.env` to GitHub.
- Use a long, unique random value for `JWT_SECRET_KEY`.
- `JWT_COOKIE_SECURE=false` is suitable only for local HTTP development. Set it to `true` when deployed behind HTTPS.
- If your frontend runs on a different origin, update `CORS_ORIGIN` to match it exactly.

### 3. Install and run the backend

```bash
cd backend

# Create a virtual environment
python -m venv .venv

# Activate it (Windows PowerShell)
.venv\Scripts\Activate.ps1

# Activate it (Windows Command Prompt)
# .venv\Scripts\activate.bat

# Activate it (macOS / Linux)
# source .venv/bin/activate

# Install backend dependencies
pip install -r flask_requirements.txt

# Start the Flask API
python run.py
```

The backend starts at:

```text
http://127.0.0.1:5001
```

Keep this terminal running.

### 4. Configure and run the frontend

Open a second terminal at the repository root:

```bash
cd frontend
```

Create `frontend/.env` with:

```env
VITE_API_URL=http://127.0.0.1:5001
```

Install dependencies and start Vite:

```bash
npm install
npm run dev
```

Open the frontend URL printed by Vite. With the default Vite configuration, this is usually:

```text
http://localhost:5173
```

The frontend API base URL must point to the Flask server, not to the frontend development server.

### 5. Create an initial user

The backend provides a Flask CLI command to create an active user. With the backend virtual environment activated, run this from the `backend/` directory:

```bash
flask --app run create-user
```

Follow the prompts to enter a username, email, full name, password, and role (`admin` or `operator`). Use the administrator role for the account that will manage users.

If the `flask` command is not found, confirm that the backend virtual environment is activated and the dependencies are installed.

## How Prediction Works

1. The operator selects or enters machine details and provides the required operating/sensor readings.
2. The frontend sends the values as a JSON request to the Flask prediction endpoint.
3. The backend validates the request and arranges the input features in the expected model schema.
4. The saved preprocessing artifact transforms the input.
5. The XGBoost model produces a failure-risk probability.
6. The backend maps the probability to a risk category using the configured thresholds.
7. The application prepares contributing factors, range observations, and a maintenance recommendation.
8. The prediction is saved in MongoDB. A medium- or high-risk result also creates an alert.
9. The frontend displays the result and makes it available in dashboard/history views.

## Risk Categories

The application classifies predictions into three categories:

| Category | Meaning |
|---|---|
| **LOW** | The model's estimated risk is below the configured medium-risk threshold. |
| **MEDIUM** | The estimate reaches the configured medium-risk threshold but remains below the high-risk threshold. |
| **HIGH** | The estimate reaches or exceeds the configured high-risk threshold. |

The numerical thresholds are read from `backend/trained_models/model_config.json`. Refer to that file for the exact values used by the current model.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection URI |
| `MONGODB_DB` | MongoDB database name; defaults to `predictx` |
| `JWT_SECRET_KEY` | Secret used to sign JWTs; required outside tests |
| `JWT_COOKIE_SECURE` | Enables secure refresh cookies when set to `true` |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins |
| `MONGO_CONNECT_TIMEOUT_MS` | MongoDB connection timeout in milliseconds |
| `RATELIMIT_STORAGE_URI` | Flask-Limiter storage URI; defaults to in-memory storage |

### Frontend (`frontend/.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the Flask backend, e.g. `http://127.0.0.1:5001` |

Vite exposes variables prefixed with `VITE_` to browser code. Do not put secrets in frontend environment variables.

## Testing

Backend tests are configured with pytest. From the `backend/` directory, with the virtual environment activated:

```bash
pytest
```

To run a specific test file:

```bash
pytest tests/<test_file>.py
```

Use the test files present in the repository for the available test coverage. No frontend test command is currently defined in `frontend/package.json`.

## Security Notes

- Never commit `.env` files, database credentials, JWT secrets, or private keys.
- Use HTTPS and `JWT_COOKIE_SECURE=true` in production.
- Restrict MongoDB network access and use a database user with only the permissions the application needs.
- Configure production CORS origins explicitly; do not allow arbitrary origins.
- Review authorization and data ownership checks before exposing the application to multiple factories or organizations.
- Use a persistent rate-limit store if deploying multiple backend instances.
- Do not use Flask's built-in development server as the public production server.

## System Design Documentation

The detailed architecture document is available here:

**[System Design — `docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md)**

It covers the component architecture, prediction sequence, MongoDB collections and relationships, API domains, authentication/security, deployment, reliability, current scope, and future architecture extensions.

## Limitations and Future Scope

The following are potential extensions and should not be interpreted as existing features:

- Direct sensor integration using IoT devices or an edge gateway.
- MQTT or another message broker for continuous telemetry ingestion.
- Time-series storage and scheduled/streaming inference.
- Notification delivery through email, SMS, or push services.
- Multi-factory tenant isolation and organization-level access control.
- Model versioning, drift monitoring, retraining, and rollback workflows.

## Disclaimer

This application provides machine-learning-based decision support. A predicted probability is a model estimate, not a guarantee that a machine will or will not fail. Operators and qualified maintenance personnel should verify alerts and follow applicable inspection and safety procedures.
