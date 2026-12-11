# Wine API

RESTful API for managing a wine inventory, built with Node.js, Express 5, MongoDB and Mongoose.

## Features
- CRUD for the wine inventory (GET, POST, PATCH, DELETE)
- Input validation with clear error messages
- Automated tests (Mocha, Chai, Supertest) on an in-memory MongoDB: no database or running server needed
- GitHub Actions CI on Node 20, 22 and 24

## Requirements
- Node.js 20 or newer
- MongoDB (local or Atlas) to run the API; the tests start their own

## Setup
1. Clone and install:
   ```sh
   git clone https://github.com/Eduart80/wine-api.git
   cd wine-api
   npm install
   ```
2. Create a `.env` file:
   ```env
   DATABASE_URL=mongodb://localhost:27017/wine-inventory
   PORT=3000
   ```
3. Start the server:
   ```sh
   npm start      # or: npm run dev (restarts on file changes)
   ```

## API

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/inventory` | 200, list of wines (newest first) | |
| GET | `/inventory/:id` | 200, one wine | 400 bad id, 404 not found |
| POST | `/inventory` | 201, the new wine | 400 validation |
| PATCH | `/inventory/:id` | 200, the updated wine | 400 validation / nothing to update, 404 |
| DELETE | `/inventory/:id` | 204, no body | 400 bad id, 404 |

Errors always come back as JSON: `{ "message": "..." }`.

### Wine object
| Field | Type | Rules |
|---|---|---|
| `name` | string | required, max 100 characters |
| `wine` | string | required, one of `red`, `white`, `rose`, `sparkling`, `dessert`, `fortified` (case does not matter) |
| `year` | number | required, whole number from 1800 to the current year |
| `origin` | string | required, max 100 characters (the old name `origine` is still accepted) |
| `inventoryDate` | date | set automatically when the wine is added |

Fields not in this list are ignored. Example requests are in `router.rest` (VS Code REST Client).

## Testing
```sh
npm test             # run the tests
npm run test:report  # also build an HTML report in mochawesome-report/
```

## Future improvements
- Price, bottle quantity and bottle size (ml)
- Images
- Search, filters (`?wine=red&year=2010`) and paging
