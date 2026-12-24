# Todo-API

A small Express and PostgreSQL todo app. It lists todos at `/todo` and adds new ones from the form at `/todo/new`.

## Requirements

- Node.js 22 or newer (see `.nvmrc`)
- PostgreSQL

## Setup

1. Create the database:

   ```sh
   createdb todo
   ```

   The development connection defaults to `postgres://localhost/todo`. Set `DATABASE_URL` to use a different database.

2. Install dependencies, run migrations and load the sample data:

   ```sh
   cd server
   npm ci
   npm run migrate
   npm run seed
   ```

3. Start the app:

   ```sh
   npm start
   ```

   Then open http://localhost:3000/todo. Set `PORT` to listen on a different port.

## Scripts

| Script | Description |
| --- | --- |
| `npm start` | Start the server |
| `npm run migrate` | Apply database migrations |
| `npm run rollback` | Roll back the last migration batch |
| `npm run seed` | Load the sample todos |
| `npm test` | Run the integration tests (needs a migrated database) |

## Routes

| Method | Path | Description |
| --- | --- | --- |
| GET | `/todo` | List all todos |
| GET | `/todo/new` | Show the new todo form |
| POST | `/todo/new` | Validate and save a todo, then redirect to `/todo` |

A todo needs a title and a priority from 1 to 6. The description is optional. Invalid submissions return status 400 and show the validation errors on the form.

## Production

Set `NODE_ENV=production` and `DATABASE_URL`. The production configuration connects with `?ssl=true`.
