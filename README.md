# Finance Management Application

A full-stack finance management application built with **React** and **FastAPI**. It provides a simple interface for recording income and expenses, viewing transaction history, and navigating transactions with pagination.

## Features

- **Add transactions:** Record an amount, category, description, transaction type (income or expense), and date.
- **View transaction history:** Display saved transactions in a responsive table.
- **Pagination:** Browse transactions five rows at a time using Previous, Next, and page-number controls.
- **Responsive layout:** Bootstrap styling and horizontal table scrolling on narrower screens.
- **Form validation:** Required inputs and a positive amount field in the frontend.
- **API integration:** React communicates with a FastAPI REST API.
- **Database persistence:** SQLAlchemy stores and retrieves transactions using the configured database.
- **Submission feedback:** Disable the submit button while saving and show API errors.

## Tech Stack

| Layer       | Technology                       |
| ----------- | -------------------------------- |
| Frontend    | React, JavaScript, Bootstrap     |
| HTTP client | Axios (via the `api` module)     |
| Backend     | Python, FastAPI, Pydantic        |
| ORM         | SQLAlchemy                       |
| Database    | Configured through `database.py` |

## Application Flow

1. The user enters transaction details in the React form.
2. React sends a `POST /transactions/` request to FastAPI.
3. FastAPI validates the request and saves the transaction through SQLAlchemy.
4. React fetches the updated transaction list with `GET /transactions/`.
5. The table displays five fetched transactions per page.

## Transaction Fields

| Field         | Type    | Description                                |
| ------------- | ------- | ------------------------------------------ |
| `id`          | Integer | Database-generated transaction identifier  |
| `amount`      | Float   | Transaction amount                         |
| `category`    | String  | Transaction category                       |
| `description` | String  | Transaction description                    |
| `is_income`   | Boolean | `true` for income, `false` for expense     |
| `date`        | String  | Transaction date (entered as `YYYY-MM-DD`) |

## API Endpoints

### Create a transaction

**`POST /transactions/`**

Example request:

```json
{
  "amount": 1500,
  "category": "Learning",
  "description": "Online course",
  "is_income": false,
  "date": "2026-12-20"
}
```

Returns the saved transaction, including its generated `id`.

### Get transactions

**`GET /transactions/`**

Optional query parameters:

- `skip`: Number of records to skip (default: `0`)
- `limit`: Maximum number of records returned (default: `100`)

Example: `GET /transactions/?skip=0&limit=5`

> **Note:** The current React interface uses client-side pagination on the fetched records. The backend's default limit is 100, so additional backend pagination integration would be needed to navigate larger datasets reliably.

## Getting Started

### Prerequisites

- Python 3.10+ (or a version supported by your installed dependencies)
- Node.js and npm
- A database configured in `database.py`

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd YOUR_REPOSITORY_FOLDER
```

Replace these values with your GitHub repository URL and local folder name.

### 2. Set up the FastAPI backend

Open a terminal in the folder containing `main.py`, `models.py`, and `database.py`.

Create and activate a virtual environment:

**Windows:**

```bash
python -m venv .venv
.venv\Scripts\activate
```

**macOS/Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install fastapi "uvicorn[standard]" sqlalchemy
```

Also install the appropriate database driver if your configured database requires one.

Start the API:

```bash
uvicorn main:app --reload
```

The API is available at `http://127.0.0.1:8000` by default.

Interactive API documentation: `http://127.0.0.1:8000/docs`

> If `main.py` is inside a Python package rather than the current directory, adjust the Uvicorn module path and imports accordingly.

### 3. Set up the React frontend

Open a second terminal in the frontend project folder:

```bash
npm install
npm install axios bootstrap
npm run dev
```

The example assumes a Vite-based React project. If your project uses another development server, use its configured start command instead.

Ensure Bootstrap CSS is imported in your frontend entry point:

```javascript
import "bootstrap/dist/css/bootstrap.min.css";
```

### 4. Configure API connectivity

An example `src/api.js` Axios client:

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export default api;
```

Configure FastAPI CORS to allow the **actual origin** of your React development server, such as `http://localhost:5173` or `http://localhost:3000`.

## Suggested Project Structure

The exact folders may differ in your repository:

```text
finance-management/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Current Limitations

- Duplicate submissions are not prevented at the database level.
- Transactions are currently listed, not edited or deleted through the shown API.
- Client-side pagination only covers records returned by the GET request.
- The shown API does not include user authentication or authorization.
- Financial amounts are modeled as floating-point values; fixed-precision decimal storage is preferable for production financial applications.

## Potential Enhancements

- Edit and delete transactions
- Search, filter, and sort transaction history
- Income, expense, and balance summaries
- Monthly spending charts and category breakdowns
- Server-side pagination with total-record counts
- Authentication and user-specific transactions
- Stronger validation, tests, and deployment configuration

## License

No license has been specified yet. Add a `LICENSE` file if you want to define reuse permissions.
