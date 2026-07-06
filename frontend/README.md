# RecruitFlow Frontend

React + TypeScript + Vite frontend for the RecruitFlow ASP.NET Core backend.

## Run

From the repository root:

```bash
cd frontend
npm install
npm run build
npm run dev
```

Backend should run at:

```text
http://localhost:5000
```

Swagger:

```text
http://localhost:5000/swagger
```

Seeded login accounts:

```text
admin@recruitflow.local / Admin@12345
recruiter@recruitflow.local / Recruiter@12345
interviewer@recruitflow.local / Interviewer@12345
```

## Notes

- No mock data.
- No Mock Mode.
- No Tailwind.
- Frontend API base URL: `http://localhost:5000/api`.
- Auth token key: `recruitflow_token`.
- User cache key: `recruitflow_user`.
