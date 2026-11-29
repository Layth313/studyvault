
# StudyVault

StudyVault is a note management application built with React, JavaScript, Node.js, Express, and MariaDB. It is designed to help users organize study material, manage priorities, and track their progress.

The application currently features a React frontend with browser-based persistence and a separate Express API with MariaDB-backed read endpoints. Full-stack integration is in progress.

## Screenshots

### Application Overview

![StudyVault Overview](docs/screenshots/studyvault-overview.png)

### Note Management

![StudyVault Note Management](docs/screenshots/studyvault-notes.png)

## Features

### Frontend

- Create, edit, and delete notes.
- Organize notes by category and priority.
- Mark notes as completed or active.
- Search notes by title or content.
- Filter notes by category, priority, and completion status.
- Sort notes by creation date or title.
- Track note counts, high-priority notes, and completion rates.
- Validate required fields and character limits.
- Display creation and modification timestamps.
- Persist notes across browser sessions using localStorage.
- Clear completed notes or reset all notes.

### Backend

- Express API with JSON responses.
- MariaDB connection pooling.
- Database-backed note retrieval.
- Parameterized SQL queries for individual note lookup.
- Request parameter validation.
- HTTP error handling for invalid requests, missing records, and database failures.
- Environment-based database configuration.

## Tech Stack

| Category | Technologies |
| --- | --- |
| Frontend | React, JavaScript, HTML, CSS, Vite |
| Backend | Node.js, Express |
| Database | MariaDB, SQL |
| Development Tools | Git, GitHub, ESLint |

## Application Architecture

```text
Current frontend:

React Components
       |
React State Management
       |
Browser localStorage

Current backend:

HTTP Requests
       |
Express API
       |
MariaDB Connection Pool
       |
MariaDB Database
```

The frontend and backend currently operate independently. Connecting the React interface to the database-backed API is part of ongoing development.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | API status message |
| GET | `/api/notes` | Retrieve all database notes |
| GET | `/api/notes/:id` | Retrieve a note by ID |

The API includes response handling for successful requests, invalid note IDs, missing records, and database errors.

Database-backed create, update, and delete operations are planned for future development.

## Project Structure

```text
studyvault/
├── docs/
│   └── screenshots/
├── public/
├── src/
│   ├── components/
│   │   ├── NoteCard.jsx
│   │   └── NoteForm.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── server/
│   ├── database.mjs
│   ├── server.mjs
│   ├── schema.sql
│   ├── test-database.mjs
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 22.13+ within the Node.js 22 release line, or Node.js 24+
- npm
- MariaDB for backend database functionality

### Clone the Repository

```bash
git clone https://github.com/Layth313/studyvault.git
cd studyvault
```

### Frontend Setup

From the project root, install the dependencies and start Vite:

```bash
npm ci
npm run dev
```

Open the local address displayed in the terminal, typically:

http://localhost:5173

The frontend can run independently without the backend or database.

### Database Setup

1. Start a local MariaDB server.
2. Execute `server/schema.sql` using your database administration tool.
3. Copy `server/.env.example` to `server/.env`.
4. Configure the environment variables for your local database connection.

The environment configuration includes:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=studyvault
DB_CONNECTION_LIMIT=5
```

Use a database account with appropriate permissions. The private `.env` file is excluded from version control.

### Backend Setup

Open a separate terminal:

```bash
cd server
npm ci
node server.mjs
```

The Express server uses port 3000.

http://localhost:3000

The current backend is intended for local development, not public deployment.

## Validation and Testing

Run the frontend lint checks:

```bash
npm run lint
```

Generate a production build:

```bash
npm run build
```

Test database connectivity from the project root:

```bash
node server/test-database.mjs
```

Frontend lint and build checks have passed locally. Database read endpoints are implemented, with current database connectivity verification pending.

## Development Roadmap

- [x] React note management interface
- [x] Note creation, editing, and deletion
- [x] Search, filtering, and sorting
- [x] Categories, priorities, and completion tracking
- [x] Browser-based persistence
- [x] Express API foundation
- [x] MariaDB schema and connection pool implementation
- [x] Database read endpoint implementation
- [ ] Database-backed create, update, and delete operations
- [ ] Frontend and backend integration
- [ ] Expanded database schema for note metadata
- [ ] Automated API and end-to-end testing
- [ ] User interface improvements

## Project Status

StudyVault is an ongoing software development project focused on building a complete full-stack application and developing practical experience with frontend development, backend APIs, relational databases, validation, debugging, and software testing.
