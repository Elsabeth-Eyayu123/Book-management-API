# Book Management API

## About the Project
A REST API for a small community library in Addis Ababa. Clients can list, find, filter, add, replace, edit, and remove books through HTTP requests. The server loads its initial books from `books.json`; changes are held in memory and reset when the server restarts.

## Features
- List, find, filter, create, replace, edit, and delete books.
- Validate IDs and request bodies.
- Return clear JSON errors and appropriate HTTP status codes.
- Health-check endpoint.

## Technologies Used
- JavaScript and Node.js 22.9 or later
- Express 5
- Node built-in `node:fs/promises`, `node:path`, and `node:url`
- ES modules and npm

## Project Structure
`app.js` contains Express middleware and routes; `server.js` loads data and starts the server; `books.js` manages in-memory book data; `config.js` configures the file path and port; `books.json` contains seed data. `requests.http` contains route examples.

## How to Run
1. Install Node.js 22.9 or later.
2. Open a terminal in this folder.
3. Run `npm install` to install Express and generate/update `package-lock.json`.
4. Run `npm start`.
5. Visit `http://localhost:3000/health`.

The app uses `process.env.PORT` and defaults to port 3000. `.env.example` shows `PORT=3000`. If you use a local `.env`, copy `.env.example` to `.env`; keep `.env` out of Git. This project does not load `.env` automatically: set the environment variable in your terminal or use a local environment-file tool. On Windows CMD, use `set PORT=4000` before `npm start`. On PowerShell, use `$env:PORT=4000`.

## API Routes

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/health` | Check server status | 200 |
| GET | `/books` | List all books | 200 |
| GET | `/books?genre=Fiction` | Filter by genre, case-insensitive | 200 |
| GET | `/books/:id` | Find one book | 200 |
| POST | `/books` | Create a book; server assigns ID | 201 |
| PUT | `/books/:id` | Replace all editable fields | 200 |
| PATCH | `/books/:id` | Update supplied editable fields | 200 |
| DELETE | `/books/:id` | Delete a book, no response body | 204 |

POST and PUT require `title`, `author`, and `genre`. PATCH requires at least one of those fields. Supplied values must be non-empty strings; the server trims spaces. Client-supplied `id` and unsupported fields are rejected.

### Example request bodies

POST:
```json
{ "title": "Things Fall Apart", "author": "Chinua Achebe", "genre": "Fiction" }
```

PUT must send all three fields:
```json
{ "title": "The Alchemist - Updated", "author": "Paulo Coelho", "genre": "Fiction" }
```

PATCH can send only the field being changed:
```json
{ "genre": "Classic Fiction" }
```

### Example responses

POST returns `201 Created`, a `Location` header such as `/books/4`, and the created book:
```json
{ "id": 4, "title": "Things Fall Apart", "author": "Chinua Achebe", "genre": "Fiction" }
```

A successful DELETE returns `204 No Content` with an empty body. Do not call `response.json()` on that response.

Invalid POST example (400):
```json
{ "title": "Only a title" }
```
Response:
```json
{ "error": "title, author, and genre are all required." }
```

Missing book example (404), `GET /books/99999`:
```json
{ "error": "Book not found" }
```

Use `requests.http` with the VS Code REST Client extension, or use Postman, Thunder Client, or curl. The request file demonstrates every required route and includes 400 and 404 cases.

## Week 3 Concepts Demonstrated

### Node.js runtime and event loop
Node.js runs JavaScript outside the browser. `loadBooks()` awaits `readFile()`, allowing Node to wait for file I/O without a busy loop. While asynchronous I/O is pending, Node can continue other work. A long synchronous loop would block the event loop and delay requests. Independent I/O operations do not have a guaranteed completion order.

### Browser JavaScript versus Node
`document.querySelector()` is an example of a browser-only DOM API. This API does not use the DOM because it runs in Node.js and responds to HTTP requests rather than changing a browser page. Node APIs used here include `process.env` and `node:fs/promises`; the project also uses `node:path` and `node:url`.

### Globals and process
`process.env.PORT` reads an environment variable. `process.cwd()` returns the current working directory of the Node process. The project builds the `books.json` path from the module's location using `import.meta.url`, `fileURLToPath()`, and `path.dirname()`. This is more reliable than assuming the terminal's current directory is the project directory.

### ES modules
`package.json` sets `"type": "module"`. Named imports and exports connect separate files: `books.js` manages data, `app.js` defines routes, `config.js` provides configuration, and `server.js` starts the application. Local imports include `.js` extensions.

### npm and package.json
`package.json` declares Express and the `start` and `dev` scripts. `npm install` installs dependencies and creates `package-lock.json`. In a fresh clone, `npm ci` installs the versions recorded in the lockfile. `node_modules/` is generated locally and ignored by Git.

### Built-in modules
`node:fs/promises`, `node:path`, and `node:url` are included with Node.js and do not need npm installation. The app uses `readFile()` to read seed data and path utilities to locate it.

### HTTP and Express
Express provides routing and middleware. `express.json()` parses JSON request bodies. GET reads resources, POST creates, PUT replaces, PATCH partially updates, and DELETE removes. `:id` is a route parameter and `genre` is a query parameter. Responses use status codes including 200, 201, 204, 400, and 404.

### Week 1 and Week 2 review
The project uses arrays for the collection, objects for individual books, functions for separate operations, conditions for validation, and `async`/`await` with `try`/`catch` for startup file reading and error handling.

## Limitations
There is no database. The app reads the original books from `books.json` once at startup and keeps changes in an in-memory array. POST, PUT, PATCH, and DELETE changes are lost after restarting the server. Saving changes back to `books.json`, adding a database, and adding authentication are outside this assignment.

## Author
Elsabeth Eyayu

## Project Context
BeXpert — Week 3 Node.js and Express
