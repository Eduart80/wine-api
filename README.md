# Wine API

RESTful API and web page for managing a wine inventory, built with Node.js, Express 5, MongoDB and Mongoose.

Open http://localhost:3000/ for the wine page: browse wines, add one, delete one.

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
   DATABASE_URL=mongodb://localhost:27017/wine2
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
| `date` | number | required, vintage year from 1800 to this year |
| `color` | string | required, one of red, white, rose, sparkling, dessert, orange (case does not matter) |
| `alcohol` | number | percent, 0 to 100 |
| `volume` | number | ounces |
| `price` | number | dollars, 0 or more |
| `image` | string | http(s) link to a bottle picture |
| `grape` | string | stored as `greap`; both names are accepted |
| `origin` | string | stored as `origine`; both names are accepted |
| `address`, `information`, `healthWarning` | string | free text |
| `created_Date` | date | set automatically |

Fields not in this list are ignored. Example requests are in `router.rest` (VS Code REST Client).

## Testing
```sh
npm test             # run the tests
npm run test:report  # also build an HTML report in mochawesome-report/
```

## Future improvements
- Bottle quantity in stock
- Edit a wine from the page
- Search, filters (`?color=red&date=2019`) and paging
