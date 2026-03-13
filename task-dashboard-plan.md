# Task Dashboard Plan

## Goal
Criar um painel de gerenciamento de tarefas com recursos como métricas de performance (Feitas Hoje, Atrasadas, Total), recorrência automática, organização por prioridades/tags e suporte a dados históricos, tudo numa elegante UI construída sobre React, Express e Prisma (SQLite).

## Tasks
- [ ] Task 1: Setup `/backend` with Express, Prisma and SQLite → Verify: Backend boots correctly on its given port.
- [ ] Task 2: Create Prisma Schema for `User`, `Task`, `Category`, `Tag` → Verify: `npx prisma db push` succeeds and creates local dev database.
- [ ] Task 3: Build Auth Controller & Routes (JWT) → Verify: Can POST to /register and /login and get token.
- [ ] Task 4: Build Tasks CRUD Controller → Verify: Can create, update, fetch and complete tasks.
- [ ] Task 5: Implement `node-cron` Background Job for recurrence → Verify: The cron fires when invoked and creates/renews tasks properly.
- [ ] Task 6: Setup `/frontend` with Vite (React + TS + Tailwind) → Verify: Application loads standard Vite splash screen on browser.
- [ ] Task 7: Build `AuthContext` and Authentication pages → Verify: User can log into the app manually directly via browser UI.
- [ ] Task 8: Build the UI Dashboard (Metric Cards + Top Widgets) → Verify: Displaying dummy data smoothly and responsively.
- [ ] Task 9: Connect Frontend logic with backend APIs (Axios + React Query) → Verify: Data populated in dashboard is real.
- [ ] Task 10: Complete UI flows for task creation (Categories, Tags, Priority select) → Verify: Task is created accurately in DB via the Front End interface.

## Done When
- [ ] A user can sign up, log in and view their empty dashboard dashboard elegantly designed.
- [ ] A user can create full-featured tasks (Due Dates, Tag linking, priority assignment).
- [ ] Concluding tasks visibly affects the Dashboard's "Done Today" counter but it stays saved on DB.
- [ ] The recurrence logic is properly initialized to run daily.
