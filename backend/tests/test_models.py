import pytest
from datetime import datetime
from models import Todo


class TestTodoModel:
    """Test cases for the Todo model."""
    
    def test_todo_creation_minimal(self, app):
        """Test creating a todo with minimal required fields."""
        with app.app_context():
            todo = Todo(title='Test Todo')
            assert todo.title == 'Test Todo'
            assert todo.description is None
            assert todo.completed is False
            assert todo.created_at is None  # Not set until saved to DB
    
    def test_todo_creation_full(self, app):
        """Test creating a todo with all fields."""
        with app.app_context():
            todo = Todo(
                title='Complete Todo',
                description='Full description',
                completed=True
            )
            assert todo.title == 'Complete Todo'
            assert todo.description == 'Full description'
            assert todo.completed is True
    
    def test_todo_repr(self, app):
        """Test the string representation of a todo."""
        with app.app_context():
            from database import db
            todo = Todo(title='Test Todo')
            db.session.add(todo)
            db.session.commit()
            
            repr_str = repr(todo)
            assert 'Todo' in repr_str
            assert str(todo.id) in repr_str
            assert 'Test Todo' in repr_str
    
    def test_todo_to_dict(self, app):
        """Test converting a todo to dictionary."""
        with app.app_context():
            from database import db
            todo = Todo(
                title='Dict Todo',
                description='Test description',
                completed=True
            )
            db.session.add(todo)
            db.session.commit()
            
            todo_dict = todo.to_dict()
            assert isinstance(todo_dict, dict)
            assert todo_dict['id'] == todo.id
            assert todo_dict['title'] == 'Dict Todo'
            assert todo_dict['description'] == 'Test description'
            assert todo_dict['completed'] is True
            assert 'created_at' in todo_dict
            assert isinstance(todo_dict['created_at'], str)  # ISO format string
    
    def test_todo_to_dict_none_description(self, app):
        """Test to_dict with None description."""
        with app.app_context():
            from database import db
            todo = Todo(title='No Description')
            db.session.add(todo)
            db.session.commit()
            
            todo_dict = todo.to_dict()
            assert todo_dict['description'] is None
    
    def test_todo_from_dict(self, app):
        """Test creating a todo from dictionary."""
        with app.app_context():
            data = {
                'title': 'From Dict',
                'description': 'Created from dict',
                'completed': True
            }
            todo = Todo.from_dict(data)
            
            assert todo.title == 'From Dict'
            assert todo.description == 'Created from dict'
            assert todo.completed is True
    
    def test_todo_from_dict_minimal(self, app):
        """Test creating a todo from dictionary with minimal data."""
        with app.app_context():
            data = {'title': 'Minimal'}
            todo = Todo.from_dict(data)
            
            assert todo.title == 'Minimal'
            assert todo.description is None
            assert todo.completed is False
    
    def test_todo_from_dict_missing_title(self, app):
        """Test creating a todo from dictionary without title."""
        with app.app_context():
            data = {'description': 'No title'}
            todo = Todo.from_dict(data)
            
            assert todo.title is None  # Will fail validation when saved
            assert todo.description == 'No title'
    
    def test_todo_persistence(self, app):
        """Test that todo is properly persisted to database."""
        with app.app_context():
            from database import db
            
            # Create and save todo
            todo = Todo(title='Persistent Todo', description='Test')
            db.session.add(todo)
            db.session.commit()
            todo_id = todo.id
            
            # Clear session and retrieve
            db.session.remove()
            retrieved_todo = Todo.query.get(todo_id)
            
            assert retrieved_todo is not None
            assert retrieved_todo.title == 'Persistent Todo'
            assert retrieved_todo.description == 'Test'
            assert retrieved_todo.completed is False
            assert isinstance(retrieved_todo.created_at, datetime)
    
    def test_todo_update(self, app):
        """Test updating a todo in the database."""
        with app.app_context():
            from database import db
            
            # Create todo
            todo = Todo(title='Original')
            db.session.add(todo)
            db.session.commit()
            todo_id = todo.id
            
            # Update todo
            todo.title = 'Updated'
            todo.completed = True
            db.session.commit()
            
            # Retrieve and verify
            updated_todo = Todo.query.get(todo_id)
            assert updated_todo.title == 'Updated'
            assert updated_todo.completed is True
    
    def test_todo_delete(self, app):
        """Test deleting a todo from the database."""
        with app.app_context():
            from database import db
            
            # Create todo
            todo = Todo(title='To Delete')
            db.session.add(todo)
            db.session.commit()
            todo_id = todo.id
            
            # Delete todo
            db.session.delete(todo)
            db.session.commit()
            
            # Verify deletion
            deleted_todo = Todo.query.get(todo_id)
            assert deleted_todo is None
    
    def test_multiple_todos(self, app):
        """Test creating and querying multiple todos."""
        with app.app_context():
            from database import db
            
            # Create multiple todos
            todos = [
                Todo(title='Todo 1'),
                Todo(title='Todo 2', completed=True),
                Todo(title='Todo 3', description='Has description')
            ]
            
            for todo in todos:
                db.session.add(todo)
            db.session.commit()
            
            # Query all todos
            all_todos = Todo.query.all()
            assert len(all_todos) >= 3
            
            # Query completed todos
            completed_todos = Todo.query.filter_by(completed=True).all()
            assert len(completed_todos) >= 1
            
            # Query by title
            specific_todo = Todo.query.filter_by(title='Todo 1').first()
            assert specific_todo is not None
            assert specific_todo.title == 'Todo 1'

# Made with Bob
