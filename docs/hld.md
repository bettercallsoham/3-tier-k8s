# High-level design

## Components

- React and TypeScript frontend: task dashboard and connectivity display.
- Express and TypeScript backend: REST API, validation, logging, and error handling.
- PostgreSQL: task records and migration history.

The frontend communicates with the backend over HTTP. Only the backend connects to PostgreSQL.
