# Taskoo Backend API

A robust task management API built with Node.js, Express, TypeORM, and PostgreSQL.

## Features

- ✅ Complete CRUD operations for tasks
- 🔍 Advanced filtering and pagination
- 📊 Task status and priority management
- 🏷️ Category and tag support
- 📅 Due date tracking
- 🗄️ Archive functionality
- 🔒 Input validation and error handling
- 🐳 Docker support for development and production
- 🚀 TypeScript for type safety
- 📝 Comprehensive logging

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL 15
- **ORM**: TypeORM
- **Language**: TypeScript
- **Validation**: class-validator
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+ (or use Docker)
- Docker and Docker Compose (optional)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd taskoo-backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start with Docker (recommended):
```bash
npm run docker:dev
```

Or start manually:
```bash
# Start PostgreSQL database
# Update .env with your database credentials
npm run build
npm run migration:run
npm start
```

### Development

Start development server with hot reload:
```bash
npm run dev
```

Or with TypeScript directly:
```bash
npm run dev:ts
```

## API Endpoints

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks with filtering |
| GET | `/api/tasks/:id` | Get a single task |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| PATCH | `/api/tasks/:id/archive` | Archive/unarchive task |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health status |

## Query Parameters

### GET /api/tasks

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `status` - Filter by status (todo, in_progress, completed, cancelled)
- `priority` - Filter by priority (low, medium, high, urgent)
- `category` - Filter by category
- `search` - Search in title and description
- `sortBy` - Sort field (createdAt, updatedAt, title, dueDate, priority, status)
- `sortOrder` - Sort direction (ASC, DESC)
- `includeArchived` - Include archived tasks (true, false)

## Task Schema

```json
{
  "id": "uuid",
  "title": "string (required, max 255)",
  "description": "string (optional)",
  "status": "todo | in_progress | completed | cancelled",
  "priority": "low | medium | high | urgent",
  "dueDate": "ISO date string (optional)",
  "category": "string (optional, max 100)",
  "tags": "string[] (optional)",
  "isArchived": "boolean",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string"
}
```

## Scripts

```bash
# Development
npm run dev          # Start with hot reload
npm run dev:ts       # Start with ts-node

# Production
npm run build        # Build TypeScript
npm start           # Start production server

# Database
npm run migration:generate  # Generate migration
npm run migration:run      # Run migrations
npm run migration:revert   # Revert last migration
npm run schema:sync        # Sync schema (dev only)

# Docker
npm run docker:dev   # Start development environment
npm run docker:prod  # Start production environment
```

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `NODE_ENV` - Environment (development, production)
- `PORT` - Server port (default: 3000)
- `DB_HOST` - Database host
- `DB_PORT` - Database port
- `DB_USERNAME` - Database username
- `DB_PASSWORD` - Database password
- `DB_DATABASE` - Database name

## Docker

### Development
```bash
docker-compose -f docker/docker-compose.yml up --build
```

### Production
```bash
docker-compose -f docker/docker-compose.prod.yml up --build
```

The development setup includes:
- PostgreSQL database
- Node.js application with hot reload
- pgAdmin for database management (http://localhost:5050)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

ISC License
