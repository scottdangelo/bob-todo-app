# Quick Start Guide

## Option 1: Using the Quick Start Script (Recommended)

```bash
cd todo-app/backend
./run.sh
```

The script will automatically:
1. Create a virtual environment (if needed)
2. Activate the virtual environment
3. Install all dependencies
4. Start the Flask server

## Option 2: Manual Setup

### Step 1: Navigate to Backend Directory
```bash
cd todo-app/backend
```

### Step 2: Create Virtual Environment
```bash
python3 -m venv venv
```

### Step 3: Activate Virtual Environment

**macOS/Linux:**
```bash
source venv/bin/activate
```

**Windows:**
```bash
venv\Scripts\activate
```

### Step 4: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 5: Run the Application
```bash
python app.py
```

## Verify Installation

The API should now be running at: **http://localhost:5000**

### Test the Health Endpoint
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "message": "Todo API is running"
}
```

### Create Your First Todo
```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "My First Todo", "description": "Testing the API"}'
```

### Get All Todos
```bash
curl http://localhost:5000/api/todos
```

## Running Tests

```bash
# Make sure you're in the backend directory with venv activated
pytest

# With coverage report
pytest --cov=. --cov-report=term-missing
```

## Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.

## Troubleshooting

### Port Already in Use
If port 5000 is already in use, you can change it in `app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=5001)  # Change to 5001 or any available port
```

### Import Errors
Make sure you're in the backend directory and the virtual environment is activated:
```bash
cd todo-app/backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
```

### Database Issues
The SQLite database is created automatically. If you encounter issues:
```bash
rm todos.db  # Remove the database file
python app.py  # Restart the server (database will be recreated)
```

## Next Steps

- See [README.md](README.md) for complete API documentation
- See [tests/README.md](tests/README.md) for testing documentation
- Build the frontend to interact with the API