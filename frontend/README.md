# Todo App Frontend

Modern, responsive frontend for the Todo application built with vanilla JavaScript, HTML5, and CSS3.

## Features

- ✨ Clean, modern UI design
- 📱 Fully responsive (mobile, tablet, desktop)
- 🎨 Smooth animations and transitions
- ⚡ Real-time updates
- 🔄 Auto-refresh every 30 seconds
- 🎯 Filter todos (All, Active, Completed)
- ✏️ Edit todos with modal dialog
- 📊 Statistics dashboard
- ⌨️ Keyboard shortcuts (ESC to close modal)
- 🛡️ XSS protection with HTML escaping

## Project Structure

```
frontend/
├── index.html          # Main HTML structure
├── css/
│   └── styles.css      # Responsive CSS styling
├── js/
│   └── app.js          # JavaScript application logic
└── README.md           # This file
```

## Setup & Running

### Option 1: Using Python's Built-in Server (Recommended)

```bash
cd todo-app/frontend
python3 -m http.server 8000
```

Then open: http://localhost:8000

### Option 2: Using Node.js http-server

```bash
# Install http-server globally (one time)
npm install -g http-server

# Run server
cd todo-app/frontend
http-server -p 8000
```

### Option 3: Using VS Code Live Server

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option 4: Direct File Access

Simply open `index.html` in your browser. Note: Some features may not work due to CORS restrictions.

## Prerequisites

**Backend API must be running!**

Make sure the Flask backend is running on `http://localhost:5001`:

```bash
cd todo-app/backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python app.py
```

## Configuration

The API endpoint is configured in `js/app.js`:

```javascript
const API_BASE_URL = 'http://localhost:5001/api';
```

If your backend runs on a different port, update this constant.

## Features Overview

### 1. Add Todos
- Enter title (required)
- Add description (optional)
- Press Enter or click "Add Todo"

### 2. View Todos
- See all todos in a clean list
- View creation date
- See completion status

### 3. Filter Todos
- **All**: Show all todos
- **Active**: Show incomplete todos
- **Completed**: Show completed todos

### 4. Complete Todos
- Click checkbox to mark as complete
- Completed todos show with strikethrough
- Updates instantly

### 5. Edit Todos
- Click edit button (✏️)
- Modal opens with current values
- Update title and/or description
- Save changes

### 6. Delete Todos
- Click delete button (🗑️)
- Confirmation dialog appears
- Todo is permanently deleted

### 7. Statistics
- **Total**: All todos count
- **Active**: Incomplete todos
- **Completed**: Completed todos

## Keyboard Shortcuts

- **ESC**: Close edit modal
- **Enter**: Submit forms

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Responsive Breakpoints

- **Desktop**: > 640px
- **Tablet**: 481px - 640px
- **Mobile**: < 480px

## Color Scheme

The app uses CSS variables for easy theming:

```css
--primary-color: #4f46e5 (Indigo)
--success-color: #10b981 (Green)
--danger-color: #ef4444 (Red)
--background: #f8fafc (Light Gray)
--surface: #ffffff (White)
```

## API Integration

The frontend communicates with the Flask backend using the Fetch API:

### Endpoints Used:
- `GET /api/todos` - Load all todos
- `POST /api/todos` - Create new todo
- `PUT /api/todos/<id>` - Update todo
- `DELETE /api/todos/<id>` - Delete todo

### Error Handling:
- Network errors are caught and displayed
- API errors show user-friendly messages
- Auto-dismiss after 5 seconds

## Development

### File Organization

**index.html**
- Semantic HTML5 structure
- Accessibility features (ARIA labels)
- Modal for editing

**styles.css**
- CSS Variables for theming
- Flexbox and Grid layouts
- Mobile-first responsive design
- Smooth animations

**app.js**
- Modular function organization
- Async/await for API calls
- Event delegation
- State management

### Adding New Features

1. **Add HTML** in `index.html`
2. **Style it** in `css/styles.css`
3. **Add logic** in `js/app.js`
4. **Test** in browser

## Troubleshooting

### Todos Not Loading

**Problem**: Empty list or loading forever

**Solutions**:
1. Check backend is running: `http://localhost:5001/api/health`
2. Check browser console for errors (F12)
3. Verify API_BASE_URL in `app.js`
4. Check CORS is enabled in backend

### CORS Errors

**Problem**: "Access-Control-Allow-Origin" error

**Solution**: Ensure Flask-CORS is installed and enabled in backend:
```python
from flask_cors import CORS
CORS(app)
```

### Styling Issues

**Problem**: CSS not loading

**Solutions**:
1. Check file path in `index.html`
2. Clear browser cache (Ctrl+Shift+R)
3. Verify `css/styles.css` exists

### JavaScript Errors

**Problem**: Features not working

**Solutions**:
1. Open browser console (F12)
2. Check for JavaScript errors
3. Verify `js/app.js` is loaded
4. Check API endpoint is correct

## Performance

- Lightweight: ~50KB total (HTML + CSS + JS)
- No external dependencies
- Fast initial load
- Efficient DOM updates
- Optimized animations

## Security

- XSS protection via HTML escaping
- No eval() or innerHTML with user data
- HTTPS recommended for production
- Input validation on frontend and backend

## Future Enhancements

Potential features to add:
- [ ] Dark mode toggle
- [ ] Drag and drop reordering
- [ ] Due dates and reminders
- [ ] Categories/tags
- [ ] Search functionality
- [ ] Bulk actions
- [ ] Export/import todos
- [ ] Offline support with Service Workers
- [ ] User authentication

## License

MIT License - Feel free to use and modify!

## Support

For issues or questions:
1. Check backend is running
2. Review browser console
3. Verify API configuration
4. Check network tab in DevTools