# RecruitFlow

RecruitFlow is a full-stack recruitment management platform built with ASP.NET Core and React. It is designed as a compact internal hiring workspace for managing job openings, candidates, applications, interviews, and skill matching in one place.

The project focuses on practical recruitment workflows: recruiters can manage candidates and job openings, move applications through hiring stages, schedule interviews, collect feedback, and compare candidate skills against job requirements. Interviewers can access assigned interviews, review jobs, submit feedback, and use the skill matching tool.

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Backend API](#backend-api)
- [Frontend Application](#frontend-application)
- [Role-Based Access](#role-based-access)
- [Getting Started](#getting-started)
- [Seed Accounts](#seed-accounts)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Environment and Configuration](#environment-and-configuration)
- [Future Improvements](#future-improvements)

## Overview

RecruitFlow provides a realistic recruitment operations workflow for small to mid-sized hiring teams. The application includes:

- Candidate management
- Job opening management
- Application pipeline tracking
- Interview scheduling
- Interview feedback submission
- Dashboard reporting
- Candidate-to-job skill matching
- JWT authentication
- Role-based authorization

The system is built as a portfolio-grade full-stack application with a working backend, PostgreSQL persistence, seeded demo data, integration tests, and a React TypeScript frontend connected to real API endpoints.

## Key Features

### Authentication and Authorization

- JWT-based login
- Protected API endpoints
- Role-based access control
- Authenticated frontend routes
- Automatic token attachment for API requests
- Session persistence through local storage

### Dashboard

- Open jobs count
- Active candidates count
- Active applications count
- Interviews scheduled for the current week
- Application stage breakdown
- Upcoming interviews list

### Candidate Management

- Candidate list with search, status filter, source filter, and pagination
- Candidate profile details
- Candidate creation form
- Candidate archive action
- Skills stored as structured arrays
- Candidate source and status tracking

### Job Opening Management

- Job list with search, status filter, level filter, and pagination
- Job detail view
- Job creation form
- Required and nice-to-have skills
- Job status, level, location, and working model tracking

### Application Pipeline

- Create applications by linking candidates to job openings
- List applications by search, stage, status, and job
- Move applications between hiring stages
- Backend-owned validation for stage transitions
- Rejected reason support

### Interview Management

- Interview list with filters for interviewer, status, and date range
- Schedule interviews
- Cancel interviews
- Submit structured interview feedback
- Score technical, communication, problem-solving, and culture-fit performance
- Final hiring recommendation support

### Skill Match

- Compare a candidate against a job opening
- Calculate match score
- Show matched required skills
- Show missing required skills
- Show nice-to-have matches
- Suggest interview questions based on skill gaps

## Tech Stack

### Backend

- ASP.NET Core 8 Web API
- C#
- Entity Framework Core
- PostgreSQL
- JWT Bearer Authentication
- ASP.NET Core Authorization Policies
- FluentValidation
- Swagger / OpenAPI
- xUnit integration tests
- Docker Compose for local PostgreSQL and pgAdmin

### Frontend

- React
- TypeScript
- Vite
- React Router
- TanStack Query
- Axios
- React Hook Form
- Zod
- Custom CSS
- Lucide React icons

### Infrastructure and Tooling

- Docker Compose
- PostgreSQL 16
- pgAdmin
- Git
- npm
- .NET CLI

## Architecture

RecruitFlow uses a classic client-server architecture.

```text
React + TypeScript frontend
        |
        | HTTP / JSON
        v
ASP.NET Core Web API
        |
        | Entity Framework Core
        v
PostgreSQL database
```

### Backend Structure

The backend follows a layered structure:

- Controllers handle HTTP requests and authorization.
- Services contain application business logic.
- DTOs define request and response contracts.
- Entities represent database models.
- Entity Framework Core handles persistence.
- Seed data initializes demo users and recruitment records.

### Frontend Structure

The frontend is organized by responsibility:

- `api/` contains API client modules.
- `types/` contains TypeScript DTO and domain types.
- `features/auth/` contains authentication state, guards, and storage helpers.
- `layout/` contains app shell, sidebar, topbar, breadcrumbs, and page header.
- `components/` contains reusable UI primitives.
- `pages/` contains route-level screens.
- `styles/` contains global CSS and design tokens.

## Project Structure

```text
RecruitFlow/
├── backend/
│   ├── RecruitFlow.Api/
│   │   ├── Controllers/
│   │   ├── Data/
│   │   ├── DTOs/
│   │   ├── Entities/
│   │   ├── Enums/
│   │   ├── Extensions/
│   │   ├── Middleware/
│   │   ├── Services/
│   │   ├── Validators/
│   │   ├── Program.cs
│   │   └── RecruitFlow.Api.csproj
│   └── RecruitFlow.Tests/
│       ├── Integration/
│       └── RecruitFlow.Tests.csproj
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── layout/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── types/
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docker-compose.yml
├── RecruitFlow.sln
└── README.md
```

## Backend API

The backend uses a consistent response wrapper for successful responses.

```ts
type ApiResponse<T> = {
  data: T;
  message?: string;
};
```

Paged list endpoints return:

```ts
type PagedResponse<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};
```

### Main Endpoints

#### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/Auth/login` | Login and receive JWT token |
| GET | `/api/Auth/me` | Get current authenticated user |

#### Dashboard

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/Dashboard/summary` | Get recruitment dashboard summary |

#### Candidates

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/Candidates` | Get paged candidate list |
| GET | `/api/Candidates/{id}` | Get candidate by ID |
| POST | `/api/Candidates` | Create candidate |
| DELETE | `/api/Candidates/{id}` | Archive candidate |

#### Jobs

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/Jobs` | Get paged job list |
| GET | `/api/Jobs/{id}` | Get job by ID |
| POST | `/api/Jobs` | Create job opening |

#### Applications

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/Applications` | Get paged application list |
| POST | `/api/Applications` | Create application |
| POST | `/api/Applications/{id}/move-stage` | Move application to another stage |

#### Interviews

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/Interviews` | Get paged interview list |
| POST | `/api/Interviews` | Schedule interview |
| POST | `/api/Interviews/{id}/feedback` | Submit interview feedback |
| POST | `/api/Interviews/{id}/cancel` | Cancel interview |

#### Skill Match

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/skill-match` | Run candidate-to-job skill matching |

## Frontend Application

The frontend is a React TypeScript application built with Vite. It connects directly to the ASP.NET Core API at:

```text
http://localhost:5000/api
```

The application uses:

- Axios for HTTP requests
- TanStack Query for server state
- React Router for routing
- React Hook Form and Zod for forms and validation
- Custom CSS for a dense internal-tool interface

The UI is intentionally styled as a practical enterprise workspace instead of a marketing landing page or demo dashboard.

## Role-Based Access

RecruitFlow supports three roles:

### Admin

Can access all modules:

- Dashboard
- Candidates
- Jobs
- Applications
- Interviews
- Skill Match

### Recruiter

Can manage the main recruitment workflow:

- Dashboard
- Candidates
- Jobs
- Applications
- Interviews
- Skill Match

### Interviewer

Can access interview-focused workflows:

- Dashboard
- Jobs
- Interviews
- Skill Match

Interviewers can view assigned interviews and submit feedback. Candidate and application management is restricted to Admin and Recruiter roles.

## Getting Started

### Prerequisites

Install the following:

- .NET 8 SDK
- Node.js 20 or later
- npm
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/recruitflow.git
cd recruitflow
```

### 2. Start PostgreSQL and pgAdmin

```bash
docker compose up -d
```

PostgreSQL runs on:

```text
localhost:5432
```

pgAdmin runs on:

```text
http://localhost:5050
```

Default pgAdmin login:

```text
Email: admin@example.com
Password: admin
```

### 3. Run the backend

```bash
dotnet run --project backend/RecruitFlow.Api/RecruitFlow.Api.csproj
```

The API runs on:

```text
http://localhost:5000
```

Swagger is available in development mode at:

```text
http://localhost:5000/swagger
```

On startup, the backend applies migrations and seeds demo data if the database is empty.

### 4. Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## Seed Accounts

Use these accounts for local testing:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@recruitflow.local` | `Admin@12345` |
| Recruiter | `recruiter@recruitflow.local` | `Recruiter@12345` |
| Interviewer | `interviewer@recruitflow.local` | `Interviewer@12345` |

## Development Workflow

### Backend

Build the backend:

```bash
dotnet build
```

Run tests:

```bash
dotnet test
```

Run the API:

```bash
dotnet run --project backend/RecruitFlow.Api/RecruitFlow.Api.csproj
```

### Frontend

Install dependencies:

```bash
cd frontend
npm install
```

Run development server:

```bash
npm run dev
```

Build production assets:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Testing

The backend includes integration tests for core API behavior.

Run all tests:

```bash
dotnet test
```

The frontend can be validated with:

```bash
cd frontend
npm run build
```

A successful frontend build confirms TypeScript compilation and Vite bundling.

## Environment and Configuration

### Backend Configuration

Development configuration is stored in:

```text
backend/RecruitFlow.Api/appsettings.Development.json
```

Important settings:

- PostgreSQL connection string
- JWT secret, issuer, audience, and expiration
- CORS allowed frontend origins
- Logging levels

Default development CORS origins:

```json
[
  "http://localhost:5173",
  "http://localhost:3000"
]
```

### Frontend Configuration

The frontend API base URL is configured for local development:

```text
http://localhost:5000/api
```

For production deployment, move this value to an environment variable such as:

```text
VITE_API_BASE_URL
```

Example:

```env
VITE_API_BASE_URL=https://your-api-domain.com/api
```

## Security Notes

This project is configured for local development and portfolio demonstration.

Before using this system in production:

- Move secrets out of `appsettings.json`
- Use environment variables or a secret manager
- Rotate JWT secrets
- Enforce HTTPS
- Add refresh token or short-lived token strategy
- Add audit logs
- Add rate limiting for login
- Add stronger user management
- Add production-grade error monitoring
- Review CORS policy
- Add input validation coverage for all write endpoints

## Future Improvements

Potential next steps:

- User management screen
- Public job board
- Job board webhook integration
- Resume upload and parsing
- Candidate notes and activity timeline
- Audit logging
- Email notifications
- Calendar integration
- Advanced pipeline analytics
- Recruiter assignment workflows
- Interview availability scheduling
- CI pipeline with backend tests and frontend build
- Dockerfile for API and frontend deployment
- Production deployment scripts

## Job Board Integration Direction

A practical production extension would be an inbound job board integration.

Recommended flow:

```text
Candidate applies on public job board
        |
        v
Job board sends signed webhook
        |
        v
RecruitFlow verifies signature
        |
        v
Create or update Candidate
        |
        v
Create Application for matching JobOpening
        |
        v
Recruiter sees application in pipeline
```

A future backend endpoint could look like:

```text
POST /api/job-board/applications
```

Recommended production requirements:

- Shared secret or signature verification
- Idempotency key
- Duplicate candidate detection by email
- Duplicate application prevention by candidate and job
- Job mapping between external job board ID and internal job ID
- Webhook event logging
- Retry-safe processing
- Integration tests for valid, duplicate, and rejected payloads

## License

This project is currently intended for portfolio and educational use. Add a license before distributing or using it commercially.
