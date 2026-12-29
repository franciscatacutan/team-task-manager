# Team Task Manager

Team Task Manager is a self-hosted project management app built with React, TypeScript, Spring Boot, and PostgreSQL. Teams can plan projects, assign tasks, and track work from a shared board.

**[Try the live demo](https://franciscatacutan.github.io/team-task-manager/)** with sample data. No account or installation required.

![Atlas mobile launch board in light mode with task priorities, assignees, and due dates](docs/screenshots/board.png)

- Manage teams, roles, invitations, and ownership handoffs.
- Plan work with project due dates, task priorities, assignees, and optional support.
- Move tasks on the board with a mouse or keyboard, or use the searchable list. **My Work** brings your assignments together across projects.
- Follow comments, activity, and notifications. Team managers can review Insights, overdue work, and operational logs.

<details>
<summary>Team Insights, task details, and mobile My Work</summary>

### Team Insights

![Team workload and task flow with eight open tasks and two completed](docs/screenshots/insights.png)

### Task details

![Trip planner task with its assignee, dates, comments, and status history](docs/screenshots/task.png)

### My Work on mobile

<img src="docs/screenshots/my-work.png" width="390" alt="Four Atlas tasks assigned to or supported by Avery" />

</details>

<details>
<summary>Dark mode</summary>

![Atlas mobile launch board in dark mode](docs/screenshots/board-dark.png)

![Team Insights in dark mode](docs/screenshots/insights-dark.png)

</details>

<details>
<summary>Sign-in screen in light and dark mode</summary>

![Sign-in form and paper airplane illustration in light mode](docs/screenshots/login.png)

![Sign-in form and paper airplane illustration in dark mode](docs/screenshots/login-dark.png)

</details>

## Try the interactive demo

[Open the demo](https://franciscatacutan.github.io/team-task-manager/), select **Product Studio**, then open **Projects** → **Atlas mobile launch**. Move a task on the board, filter the list by assignee, or open **My Work** to see assignments across projects.

Changes stay in the current tab and survive a refresh when session storage is available. **Reset demo** restores the sample workspace. Use sample data only.

To test sign-in, invitations, notifications, or collaboration between accounts, [run the full application](#run-locally-with-docker).

### Run the demo locally

Use Node.js 24.15 or later in the 24.x series. The demo runs in your browser without Docker or PostgreSQL.

```sh
cd frontend
npm ci
npm run dev:demo
```

Open [localhost:5174](http://localhost:5174/).

## Run locally with Docker

Install Docker with Compose v2 and keep ports **5173** and **8080** free. The bundled PostgreSQL profile also uses loopback port **5433** by default. Run the commands from the repository root.

1. Copy `.env.example` to `.env`. In PowerShell use `Copy-Item .env.example .env`. In Bash use `cp .env.example .env`.
2. Set `DB_PASSWORD`, an independent random `JWT_SECRET` of at least 32 bytes, and your `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`. Use a bootstrap password with at least eight characters, including upper- and lowercase letters, a digit, and a special character. Keep `.env` private.
3. Choose a database configuration below.
4. Run `docker compose up --build --wait`.
5. Open **http://localhost:5173** and sign in with the bootstrap account. For a startup check, open **http://localhost:8080/actuator/health** or inspect `docker compose logs backend`.

Use `docker compose down` to stop the stack and retain its named volume. Use `localhost` consistently for the app and its configured browser origin.

### Use bundled PostgreSQL

Keep `COMPOSE_PROFILES=bundled-postgres`. Compose starts PostgreSQL 17.12 and waits for it before starting the backend. The database in `DB_URL=jdbc:postgresql://postgres:5432/team_task_manager` must match `DB_NAME`. Inside Docker the backend uses port 5432. Tools outside Docker use the loopback port in `POSTGRES_PORT`.

If database authentication fails on first startup, check whether shell variables override DB_USERNAME or DB_PASSWORD in .env.

### Use an existing PostgreSQL server

Set `COMPOSE_PROFILES=` and configure `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` for a dedicated database and login. Start the server and create the empty database first. On Docker Desktop, a server published on the same computer is reachable at `host.docker.internal` using its published port. For a remote server, use a hostname the backend container can reach.

> **Upgrading from v1.0.0?** Flyway requires an empty database for a fresh install or a database with compatible migration history. Keep the old database or volume and read the [database guide](docs/database.md) before starting v2.0 with existing data.

## Development and local testing

| Goal                                                                       | Guide                                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Run Maven and Vite directly on Windows                                     | [Native development](docs/native-development.md)                                |
| Run Vite locally with an isolated Docker backend and database              | [Local testing](docs/local-testing.md#vite-development)                         |
| Rehearse a built stack over HTTPS or test from devices on your private LAN | [Local testing](docs/local-testing.md)                                          |
| Invite teammates or help them recover account access                       | [Pilot onboarding](docs/pilot-onboarding.md)                                    |
| Manage role access, member departures, and user archiving                  | [Permissions](docs/permissions.md) and [member handoff](docs/member-handoff.md) |
| Recover from an accidental project archive                                 | [Project archive recovery](docs/project-archive-recovery.md)                    |

The default Docker quick start uses the development profile and accepts local signups. Use the HTTPS rehearsal to try invite-only onboarding. For different users, use separate browser profiles or devices.

## Repository structure

- `frontend/src/features` holds the React and TypeScript modules. Shared controls and query behavior live in `frontend/src/components` and `frontend/src/common`.
- `backend/src/main/java/com/example/task_manager` contains the Spring Boot API, organized by application module.
- `backend/src/main/resources/db/migration` contains the Flyway migrations for PostgreSQL.
- `deploy` contains the optional local launchers and recovery scripts.

## Verify changes

Use Node.js 24.x (24.15 or later) for the frontend and a JDK 21 or newer for the backend. The backend integration tests require Docker and start disposable PostgreSQL containers.

From `frontend`:

```text
npm ci
npm run format:check
npm run lint -- --max-warnings 0
npm test
npm run build
npm run build:demo
node scripts/check-demo-build.mjs
```

Run `npm run preview:demo` from `frontend` to preview the static build in `dist-demo`. The full application build goes to `dist`.

From `backend`, run `./mvnw.cmd -B -ntp verify` on Windows or `bash ./mvnw -B -ntp verify` on Linux or macOS. CI also builds both Docker images. To apply formatting, run `npm run format` in the frontend or `spotless:apply` with the Maven wrapper in the backend.

See the [changelog](CHANGELOG.md) for release notes. Team Task Manager is licensed under [MIT](LICENSE).
