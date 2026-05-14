# 📝 Todo Application

A full-stack todo application with a Flask REST API backend and vanilla JavaScript frontend.

## 🎯 Features

### Backend (Flask)
- ✅ RESTful API with full CRUD operations
- ✅ SQLite database with SQLAlchemy ORM
- ✅ CORS enabled for frontend integration
- ✅ Comprehensive input validation
- ✅ Error handling with proper HTTP status codes
- ✅ 50+ unit tests with 90%+ code coverage

### Frontend (Vanilla JS)
- ✅ Modern, responsive design
- ✅ Real-time todo management
- ✅ Filter by status (All, Active, Completed)
- ✅ Edit todos with modal dialog
- ✅ Statistics dashboard
- ✅ Mobile-friendly interface
- ✅ Smooth animations

## 📁 Project Structure

```
todo-app/
├── backend/                    # Flask API
│   ├── app.py                 # Main Flask application
│   ├── models.py              # Database models
│   ├── database.py            # Database initialization
│   ├── requirements.txt       # Python dependencies
│   ├── tests/                 # Test suite (50+ tests)
│   │   ├── test_api.py       # API endpoint tests
│   │   ├── test_models.py    # Model tests
│   │   └── conftest.py       # Test fixtures
│   ├── run.sh                 # Quick start script
│   └── README.md              # Backend documentation
│
├── frontend/                   # JavaScript UI
│   ├── index.html             # Main HTML
│   ├── css/
│   │   └── styles.css         # Responsive styling
│   ├── js/
│   │   └── app.js             # Application logic
│   └── README.md              # Frontend documentation
│
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Modern web browser

### 1. Start the Backend

**Option A: Using the quick start script (macOS/Linux)**
```bash
cd backend
./run.sh
```

**Option B: Manual setup**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Backend will run on: **http://localhost:5001**

### 2. Start the Frontend

```bash
cd frontend
python3 -m http.server 8000
```

Frontend will run on: **http://localhost:8000**

### 3. Open in Browser

Navigate to: **http://localhost:8000**

## 🧪 Running Tests

```bash
cd backend
source venv/bin/activate
pytest                                    # Run all tests
pytest --cov=. --cov-report=term-missing # With coverage
pytest --cov=. --cov-report=html         # HTML coverage report
```

**Expected: 50+ tests passing with 90%+ code coverage**

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/todos` | Get all todos |
| GET | `/api/todos/<id>` | Get single todo |
| POST | `/api/todos` | Create new todo |
| PUT | `/api/todos/<id>` | Update todo |
| DELETE | `/api/todos/<id>` | Delete todo |

### Example API Usage

**Create a todo:**
```bash
curl -X POST http://localhost:5001/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}'
```

**Get all todos:**
```bash
curl http://localhost:5001/api/todos
```

**Update a todo:**
```bash
curl -X PUT http://localhost:5001/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

**Delete a todo:**
```bash
curl -X DELETE http://localhost:5001/api/todos/1
```

## 🗄️ Database Schema

### Todos Table

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | Unique identifier |
| title | VARCHAR(200) | NOT NULL | Todo title |
| description | TEXT | NULLABLE | Todo description |
| completed | BOOLEAN | DEFAULT FALSE | Completion status |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |

## 🎨 Frontend Features

### User Interface
- **Add Todos**: Input field with optional description
- **View Todos**: Clean list with completion status
- **Edit Todos**: Modal dialog for editing
- **Delete Todos**: Confirmation before deletion
- **Filter Todos**: All, Active, or Completed
- **Statistics**: Total, Active, and Completed counts

### Responsive Design
- **Desktop**: Full-width layout with all features
- **Tablet**: Optimized for medium screens
- **Mobile**: Touch-friendly interface

### Keyboard Shortcuts
- **ESC**: Close modal
- **Enter**: Submit forms

## 🛠️ Technology Stack

### Backend
- **Framework**: Flask 3.0
- **Database**: SQLite 3
- **ORM**: SQLAlchemy 2.0
- **CORS**: Flask-CORS 4.0
- **Testing**: pytest 7.4, pytest-cov 4.1

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with variables
- **JavaScript**: ES6+ vanilla JavaScript
- **No frameworks**: Lightweight and fast

## 📊 Testing

### Backend Tests
- **API Tests**: 35+ test cases covering all endpoints
- **Model Tests**: 15+ test cases for database operations
- **Coverage**: 90%+ code coverage
- **Test Files**:
  - `tests/test_api.py` - API endpoint tests
  - `tests/test_models.py` - Model and database tests
  - `tests/conftest.py` - Test fixtures

### Test Categories
- ✅ CRUD operations
- ✅ Input validation
- ✅ Error handling
- ✅ Edge cases
- ✅ Integration workflows

## 🔒 Security

- **XSS Protection**: HTML escaping on frontend
- **SQL Injection**: SQLAlchemy parameterized queries
- **Input Validation**: Both frontend and backend
- **CORS**: Configured for development (adjust for production)

## 📝 Development

### Backend Development
```bash
cd backend
source venv/bin/activate
python app.py  # Runs in debug mode
```

### Frontend Development
- Edit files in `frontend/`
- Refresh browser to see changes
- Use browser DevTools for debugging

### Adding Features

**Backend:**
1. Add endpoint in `app.py`
2. Update models if needed in `models.py`
3. Write tests in `tests/`
4. Run tests to verify

**Frontend:**
1. Update HTML in `index.html`
2. Add styles in `css/styles.css`
3. Add logic in `js/app.js`
4. Test in browser

## 🐛 Troubleshooting

### Backend Issues

**Port 5000 in use:**
- Change port in `app.py`: `app.run(port=5001)`

**Import errors:**
```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
```

**Database errors:**
```bash
rm backend/todos.db  # Remove database
python app.py        # Recreate database
```

### Frontend Issues

**Todos not loading:**
1. Check backend is running: `http://localhost:5001/api/health`
2. Check browser console (F12) for errors
3. Verify API_BASE_URL in `js/app.js`

**CORS errors:**
- Ensure Flask-CORS is installed in backend
- Check CORS is enabled in `app.py`

## 📚 Documentation

- **Backend**: See `backend/README.md`
- **Frontend**: See `frontend/README.md`
- **API Tests**: See `backend/API_TEST_RESULTS.md`
- **Test Suite**: See `backend/tests/README.md`

## 🎯 Future Enhancements

Potential features to add:
- [ ] User authentication
- [ ] Multiple users/accounts
- [ ] Due dates and reminders
- [ ] Categories and tags
- [ ] Search functionality
- [ ] Drag and drop reordering
- [ ] Dark mode
- [ ] Export/import todos
- [ ] Offline support
- [ ] Mobile app (React Native)

## 📄 License

MIT License - Feel free to use and modify!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## 📞 Support

For issues or questions:
1. Check the documentation in `backend/` and `frontend/`
2. Review the troubleshooting section
3. Check browser console and backend logs
4. Verify all dependencies are installed

---

**Built with ❤️ using Flask and Vanilla JavaScript**