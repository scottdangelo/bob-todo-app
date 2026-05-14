# Test Suite Documentation

## Overview
Comprehensive test suite for the Todo API with 90%+ code coverage.

## Test Files

### `test_api.py`
Tests all REST API endpoints with various scenarios:
- **TestHealthEndpoint**: Health check endpoint tests
- **TestGetTodos**: GET /api/todos and GET /api/todos/<id> tests
- **TestCreateTodo**: POST /api/todos tests with validation
- **TestUpdateTodo**: PUT /api/todos/<id> tests with partial updates
- **TestDeleteTodo**: DELETE /api/todos/<id> tests
- **TestIntegrationScenarios**: Full CRUD workflow and multi-todo management

### `test_models.py`
Tests the Todo model and database operations:
- Model creation and validation
- Dictionary serialization/deserialization
- Database persistence and retrieval
- Update and delete operations
- Multiple todo queries

## Running Tests

### Run All Tests
```bash
cd todo-app/backend
pytest
```

### Run with Coverage Report
```bash
pytest --cov=. --cov-report=term-missing
```

### Run Specific Test File
```bash
pytest tests/test_api.py
pytest tests/test_models.py
```

### Run Specific Test Class
```bash
pytest tests/test_api.py::TestCreateTodo
```

### Run Specific Test
```bash
pytest tests/test_api.py::TestCreateTodo::test_create_todo_minimal
```

### Generate HTML Coverage Report
```bash
pytest --cov=. --cov-report=html
# Open htmlcov/index.html in browser
```

## Test Coverage

The test suite covers:
- ✅ All API endpoints (GET, POST, PUT, DELETE)
- ✅ Success scenarios
- ✅ Error handling (400, 404, 500)
- ✅ Input validation
- ✅ Edge cases (empty data, whitespace, missing fields)
- ✅ Database operations (CRUD)
- ✅ Model serialization
- ✅ Integration workflows

**Target Coverage: 90%+**

## Test Statistics

### API Tests (`test_api.py`)
- 6 test classes
- 35+ test cases
- Covers all endpoints and error scenarios

### Model Tests (`test_models.py`)
- 1 test class
- 15+ test cases
- Covers model operations and database interactions

## Fixtures

### `app` (conftest.py)
- Creates Flask app with test configuration
- Uses in-memory SQLite database
- Automatically creates and drops tables

### `client` (conftest.py)
- Test client for making HTTP requests
- Used in all API tests

### `runner` (conftest.py)
- CLI test runner (if needed)

## Test Patterns

### API Test Pattern
```python
def test_endpoint(self, client):
    response = client.post('/api/todos',
                          data=json.dumps({'title': 'Test'}),
                          content_type='application/json')
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['title'] == 'Test'
```

### Model Test Pattern
```python
def test_model(self, app):
    with app.app_context():
        from database import db
        todo = Todo(title='Test')
        db.session.add(todo)
        db.session.commit()
        assert todo.id is not None
```

## Continuous Integration

Add to CI/CD pipeline:
```yaml
- name: Run tests
  run: |
    pip install -r requirements.txt
    pytest --cov=. --cov-report=xml
    
- name: Check coverage
  run: |
    coverage report --fail-under=90
```

## Troubleshooting

### Import Errors
Ensure you're in the backend directory and have installed dependencies:
```bash
cd todo-app/backend
pip install -r requirements.txt
```

### Database Errors
Tests use in-memory database, so no cleanup needed. If issues persist:
```bash
rm -f todos.db  # Remove any existing database
pytest
```

### Coverage Not Showing
Ensure `.coveragerc` and `pytest.ini` are in the backend directory.