# Campus Canteen Ordering Application (MT2 Lab Examination - Set B)

Full Stack Development: Web Designing Workshop-3, Semester 3  
Technology Stack: **Node.js (ES Modules)**, **Express.js**, **MongoDB**

## Problem Statement

A college canteen needs a simple application to manage its menu:

- **Part A (`expressApp.js`)**: An independent REST API built with Express.js using an in-memory JavaScript array to view, add, update, and delete dishes.
- **Part B (`canteen.mongodb.js`)**: MongoDB queries (`mongosh` / MongoDB Compass) to insert, search, update, and bulk-process canteen stock in `canteenDB`.

## Project Structure

```text
MT2-LABEXAM/
|-- package.json
|-- package-lock.json
|-- .gitignore
|-- README.md
|-- expressApp.js
|-- canteen.mongodb.js
|-- screenshots/
    |-- README.md
    |-- express-api-output.txt
    |-- mongodb-query-output.txt
```

## Setup

```bash
npm install
```

Make sure `package.json` includes `"type": "module"` (already configured).

## Part A: Express.js REST API

### Run the Server

```bash
node expressApp.js
```

Expected output:

```text
Express Server running at http://localhost:5000
```

Or using npm script:

```bash
npm start
```

### Endpoints

| Method | Endpoint | Description | Status Codes |
| ------ | -------- | ----------- | ------------ |
| `GET` | `/` | Welcome message for the canteen (HTML) | `200` |
| `GET` | `/timings` | Canteen name and serving hours (HTML) | `200` |
| `GET` | `/dishes` | Returns all dishes (JSON) | `200` |
| `GET` | `/dishes?category=Snacks` | Filters dishes by category (case-insensitive); returns `[]` if none match | `200` |
| `GET` | `/dishes/:id` | Returns a single dish by `id` | `200`, `404` |
| `POST` | `/dishes` | Adds a new dish (validates missing fields, positive `price`, non-negative `quantityAvailable`, duplicate `id`) | `201`, `400`, `409` |
| `PUT` | `/dishes/:id` | Updates dish details without changing `id` | `200`, `400`, `404` |
| `DELETE` | `/dishes/:id` | Deletes a dish by `id` | `200`, `404` |
| Any | Unknown route | Returns JSON error for unknown routes | `404` |

### Middleware & Error Handling (Q4)

- **Logging middleware**: Prints the HTTP method and URL for every incoming request (placed before `express.json()` so even malformed JSON requests are logged).
- **404 handler**: Returns `{ "message": "Route not found: <METHOD> <URL>" }` for unknown routes.
- **Error-handling middleware**:
  - Returns `400` (`{ "message": "Invalid JSON in request body" }`) for invalid JSON payloads.
  - Returns `500` (`{ "message": "Internal server error" }`) for any other server error.

### Sample `POST /dishes` Request

```json
{
  "id": 4,
  "name": "Poha",
  "cuisine": "Indian",
  "category": "Breakfast",
  "price": 40,
  "quantityAvailable": 18
}
```

### Expected Response (`201 Created`)

```json
{
  "message": "Dish added successfully",
  "dish": {
    "id": 4,
    "name": "Poha",
    "cuisine": "Indian",
    "category": "Breakfast",
    "price": 40,
    "quantityAvailable": 18
  }
}
```

## Part B: MongoDB Queries

Ensure MongoDB (`mongod`) is running, then execute `canteen.mongodb.js`:

```bash
mongosh --file canteen.mongodb.js
```

Or open and run the script inside **MongoDB Compass / VS Code MongoDB Playground**.

### Queries Covered

- **Setup**: Uses `canteenDB` and inserts the 6 initial dishes into `db.dishes`.
- **Q5 (New menu item)**: Inserts dish `id: 7` (`Veg Sandwich`, Western, Snacks, price `65`, `quantityAvailable: 30`) and displays all `Snacks` dishes.
- **Q6 (Budget search)**: Displays only `name` and `price` of dishes priced from `70` to `110` (inclusive).
- **Q7 (Available morning items)**: Lists `Breakfast` and `Beverages` dishes with `quantityAvailable > 0`, sorted by `price` ascending.
- **Q8 (Price revision)**: Increases price of every `Snacks` dish by `10` using `$inc`, then adds `"chef-special"` tag to dish `id: 3` using `$addToSet` (no duplicates).
- **Q9 (End-of-day stock update)**: Single `bulkWrite()` performing in order:
  1. Insert dish `id: 8` (`Samosa`, Indian, Snacks, price `30`, `quantityAvailable: 40`)
  2. Reduce `quantityAvailable` of dish `id: 5` by `5`
  3. Set `price` of dish `id: 15` to `99` (`upsert: true`)
  4. Delete all dishes with `quantityAvailable: 0`

## Verification & Screenshots

Verified execution outputs are saved in the `screenshots/` directory:

- `screenshots/express-api-output.txt`
- `screenshots/mongodb-query-output.txt`
- See `screenshots/README.md` for optional GUI/Postman screenshots to add before presenting to the examiner.
