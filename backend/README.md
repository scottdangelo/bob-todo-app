# Todo App Backend

Flask-based REST API for the Todo application with SQLite database.

## Features

- RESTful API with full CRUD operations
- SQLite database with SQLAlchemy ORM
- CORS enabled for frontend integration
- Input validation and error handling
- Todo model with title, description, completed status, and timestamps

## Setup Instructions

### 1. Create Virtual Environment

```bash
cd todo-app/backend
python -m venv venv
```

### 2. Activate Virtual Environment

**macOS/Linux:**
```bash
source venv/bin/activate
```

**Windows:**
```bash
venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Health Check
- **GET** `/api/health` - Check if API is running

### Todos
- **GET** `/api/todos` - Get all todos
- **GET** `/api/todos/<id>` - Get a specific todo
- **POST** `/api/todos` - Create a new todo
- **PUT** `/api/todos/<id>` - Update a todo
- **DELETE** `/api/todos/<id>` - Delete a todo

## Request/Response Examples

### Create Todo
```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}'
```

**Response:**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "created_at": "2026-05-12T17:35:00.000000"
}
```

### Get All Todos
```bash
curl http://localhost:5000/api/todos
```

### Update Todo
```bash
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### Delete Todo
```bash
curl -X DELETE http://localhost:5000/api/todos/1
```

## Database Schema

### Todos Table

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | Unique identifier |
| title | VARCHAR(200) | NOT NULL | Todo title |
| description | TEXT | NULLABLE | Todo description |
| completed | BOOLEAN | DEFAULT FALSE | Completion status |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |

## Project Structure

```

## Testing

### Run Tests

```bash
# Run all tests
pytest

# Run with coverage report
pytest --cov=. --cov-report=term-missing

# Run specific test file
pytest tests/test_api.py
pytest tests/test_models.py

# Generate HTML coverage report
pytest --cov=. --cov-report=html
# Open htmlcov/index.html in browser
```

### Test Coverage

The test suite includes:
- ✅ 50+ test cases covering all endpoints
- ✅ API endpoint tests (GET, POST, PUT, DELETE)
- ✅ Model and database operation tests
- ✅ Error handling and validation tests
- ✅ Integration workflow tests
- ✅ **90%+ code coverage**

See [tests/README.md](tests/README.md) for detailed test documentation.
backend/
├── app.py              # Main Flask application
├── models.py           # SQLAlchemy models
├── database.py         # Database initialization
├── requirements.txt    # Python dependencies
├── README.md          # This file
└── todos.db           # SQLite database (auto-generated)
```

## Error Handling

The API returns appropriate HTTP status codes:
- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Invalid request data
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

## Notes

- The database file (`todos.db`) is automatically created on first run
- CORS is enabled for all origins (configure for production use)
- Debug mode is enabled (disable for production)