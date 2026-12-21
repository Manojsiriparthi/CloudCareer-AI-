# CloudCareer AI

A career platform for AWS cloud, DevOps, platform and site reliability engineers in India. It helps people review their resume, close skill gaps, practise in labs and prepare for interviews.

## Status

The project is built in phases. **Phase 1, the frontend and its AWS hosting, is written and tested but not yet deployed.** Authentication, APIs and AI features come in Phases 2 and 3. Until then:

- Sign-in opens a preview session in the browser. No account is created.
- Profile and progress are stored in the browser's local storage.
- Resume scores, skill scores, study hours and admin figures are examples, marked "Sample data".

## Run it locally

Needs Node.js 20.18 or later (24 recommended).

```bash
cd frontend
npm ci
npm run dev        # http://localhost:5173
```

## Repository

| Path | Contents |
| --- | --- |
| [frontend/](frontend/README.md) | React, TypeScript, Vite and Tailwind CSS application |
| [infrastructure/](infrastructure/README.md) | Terraform modules, dev and prod environments, account bootstrap |
| [scripts/](scripts/README.md) | Frontend deployment script and its tests |
| [docs/architecture.md](docs/architecture.md) | How Phase 1 works, and why |
| [docs/deployment.md](docs/deployment.md) | First deployment, releases, rollback and troubleshooting |
| `.github/workflows/` | CI, frontend deployment and Terraform, all without stored AWS keys |
