# StudyVault

StudyVault is a full-stack personal study workspace for organizing notes, managing priorities, and tracking learning progress. It combines a responsive React interface with an Express REST API and persistent MariaDB storage.

**Project status:** Working local-development application under active development. Authentication, hosted deployment, and automated browser tests are planned, not implemented.

## Screenshots

The following screenshots show the workspace with sample study notes.

![StudyVault dashboard, editor and filters](docs/screenshots/studyvault-overview.png)

![StudyVault note cards and completion status](docs/screenshots/studyvault-notes.png)

## Features

- Create, retrieve, edit, and delete notes with persistent database storage.
- Organize notes by category, priority, and completion status.
- Search titles and contents, combine filters, and sort by creation date or title.
- Track total, active, and completed notes with a completion-rate dashboard.
- Confirm individual and bulk deletions; clear completed notes or all loaded notes.
- Validate required fields, character limits, and note metadata on the client and server.
- Display creation and update timestamps, loading and error states, and manual refresh/retry controls.
- Responsive layouts with reusable React components, visible keyboard focus, form labels, and a skip link.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, JavaScript, JSX, CSS, Vite |
| Backend | Node.js, Express |
| Database | MariaDB, SQL |
| Testing | Node.js test runner, strict assertions, mocked fetch, API integration scripts |
| Development | Git, GitHub, ESLint, npm |

## Architecture

```text
React workspace and presentation components
          |
          | HTTP / JSON (frontend API functions)
          v
Express REST API (validation and route handlers)
          |
          | Parameterized SQL via MariaDB connection pool
          v
MariaDB (persistent notes)
```

React owns the interface state. The API client centralizes request handling and validates response shapes. Express validates input and executes parameterized queries using a connection pool. MariaDB is the authoritative source of saved notes. The Vite development server proxies `/api` requests to the local backend.

Search, sorting, filtering, and dashboard statistics are calculated from the loaded notes on the client. Bulk deletion sends sequential DELETE requests and reports partial failures; it is not an atomic database transaction.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/` | API status message |
| GET | `/api/notes` | List notes |
| GET | `/api/notes/:id` | Retrieve a note |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Replace editable note fields |
| DELETE | `/api/notes/:id` | Delete a note |

Example creation request body:

```json
{
  "title": "JavaScript arrays",
  "content": "Practice map, filter, find and every.",
  "category": "Coding",
  "priority": "High",
  "completed": false
}
```

The API returns JSON note data including IDs and numeric creation/update timestamps. It uses HTTP 201 for successful creation, 200 for other successful operations, 400 for invalid input, 404 for missing notes, and 500 for handled database failures.

## Project structure

```text
studyvault/
├── docs/screenshots/       # Application screenshots
├── public/studyvault.svg   # Favicon
├── src/
│   ├── api/notes.js        # HTTP client and response validation
│   ├── components/         # Workspace, dashboard, editor, filters, note cards
│   ├── App.jsx             # Application shell
│   ├── index.css           # Global styling and layout
│   ├── Responsive.css      # Responsive and accessibility rules
│   └── main.jsx
├── server/
│   ├── server.mjs          # REST API routes
│   ├── database.mjs        # MariaDB connection pool
│   ├── schema.sql          # Fresh database schema
│   ├── migrations/         # Schema upgrades for existing installations
│   ├── test-*.mjs          # Database and API integration checks
│   └── .env.example       # Configuration template
├── tests/notes-api.test.mjs # Isolated API-client tests
├── package.json
├── package-lock.json
└── vite.config.js
```

## Getting started

### Prerequisites

- Node.js 22.13+ on the 22.x release line, or Node.js 24+ (an active LTS release is recommended)
- npm
- Local MariaDB server and a database administration tool or SQL client

### 1. Install dependencies

```bash
git clone https://github.com/Layth313/studyvault.git
cd studyvault
npm ci
npm --prefix server ci
```

### 2. Configure the database

Start MariaDB. Execute `server/schema.sql` with a database administrator account to create the database and notes table. For an older existing StudyVault schema, back up your database and apply `server/migrations/001_add_note_metadata.sql` if needed.

Create a dedicated local database user with SELECT, INSERT, UPDATE, and DELETE privileges on `studyvault.*`. Do not use a passwordless administrator account for the application.

Copy `server/.env.example` to `server/.env` (PowerShell: `Copy-Item server/.env.example server/.env`; Bash: `cp server/.env.example server/.env`). Fill in your own local settings:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=studyvault
DB_CONNECTION_LIMIT=5
```

Never commit the populated `.env` file.

### 3. Start the backend

From the project root, in a separate terminal:

```bash
npm --prefix server start
```

The API is available at `http://127.0.0.1:3000`.

### 4. Start the frontend

From the project root, in another terminal:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://127.0.0.1:5173`). Keep the backend and database running. On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is restricted.

## Testing and validation

Run from the project root:

```bash
npm test
npm run lint
npm run build
```

The isolated tests use Node's built-in test runner and mocked HTTP responses, so Express and MariaDB are not required. They cover valid and empty responses, invalid data, network failures, HTTP errors, creation request formatting, and mismatched response IDs.

With the local backend and a disposable development database running:

```bash
node server/test-database.mjs
npm run test:integration
```

Integration scripts exercise creation, validation, retrieval, updates, deletion, and missing-record handling. They create temporary records and attempt cleanup. Use a development database rather than important personal data, and inspect any remaining test records if a run fails.

The production frontend build verifies compilation; it is not a hosted deployment or a complete full-stack production configuration.

## Security and limitations

This project is intended for local development. The frontend and API bind to loopback addresses. Database configuration is stored outside tracked source files, and SQL queries use placeholders for user-supplied values.

The application currently has no authentication or per-user authorization. Do not expose it to the public internet or use it for sensitive data. Production hardening, request timeouts, concurrent-edit handling, and deployment configuration remain future work. Basic accessibility features are implemented, but a formal accessibility audit has not been completed.

## Development roadmap

- [x] Integrated frontend, REST API, and relational database
- [x] Database-backed CRUD and note metadata
- [x] Search, sorting, filtering, and progress dashboard
- [x] API validation, loading states, and recovery controls
- [x] Mocked API tests and integration test scripts
- [x] Responsive interface and reusable components
- [ ] Automated browser testing with Playwright
- [ ] Authentication and authorization
- [ ] Production configuration and deployment
