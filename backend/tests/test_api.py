import pytest
import json
from datetime import datetime


class TestHealthEndpoint:
    """Test cases for the health check endpoint."""
    
    def test_health_check(self, client):
        """Test that health check endpoint returns correct status."""
        response = client.get('/api/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert 'message' in data


class TestGetTodos:
    """Test cases for GET /api/todos endpoint."""
    
    def test_get_empty_todos(self, client):
        """Test getting todos when database is empty."""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert len(data) == 0
    
    def test_get_todos_with_data(self, client):
        """Test getting todos when database has data."""
        # Create test todos
        client.post('/api/todos', 
                   data=json.dumps({'title': 'Test Todo 1'}),
                   content_type='application/json')
        client.post('/api/todos',
                   data=json.dumps({'title': 'Test Todo 2', 'description': 'Description 2'}),
                   content_type='application/json')
        
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert len(data) == 2
        
        # Verify todos are ordered by created_at desc (newest first)
        assert data[0]['title'] == 'Test Todo 2'
        assert data[1]['title'] == 'Test Todo 1'
    
    def test_get_single_todo(self, client):
        """Test getting a single todo by ID."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Single Todo', 'description': 'Test description'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Get the todo
        response = client.get(f'/api/todos/{todo_id}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['id'] == todo_id
        assert data['title'] == 'Single Todo'
        assert data['description'] == 'Test description'
        assert data['completed'] is False
        assert 'created_at' in data
    
    def test_get_nonexistent_todo(self, client):
        """Test getting a todo that doesn't exist."""
        response = client.get('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'


class TestCreateTodo:
    """Test cases for POST /api/todos endpoint."""
    
    def test_create_todo_minimal(self, client):
        """Test creating a todo with only required fields."""
        response = client.post('/api/todos',
                              data=json.dumps({'title': 'New Todo'}),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'New Todo'
        assert data['description'] is None
        assert data['completed'] is False
        assert 'id' in data
        assert 'created_at' in data
    
    def test_create_todo_full(self, client):
        """Test creating a todo with all fields."""
        response = client.post('/api/todos',
                              data=json.dumps({
                                  'title': 'Complete Todo',
                                  'description': 'Full description',
                                  'completed': True
                              }),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Complete Todo'
        assert data['description'] == 'Full description'
        assert data['completed'] is True
    
    def test_create_todo_with_whitespace_title(self, client):
        """Test that whitespace is trimmed from title."""
        response = client.post('/api/todos',
                              data=json.dumps({'title': '  Trimmed Title  '}),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Trimmed Title'
    
    def test_create_todo_empty_description(self, client):
        """Test that empty description is stored as None."""
        response = client.post('/api/todos',
                              data=json.dumps({'title': 'Todo', 'description': '   '}),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['description'] is None
    
    def test_create_todo_missing_title(self, client):
        """Test creating a todo without title returns error."""
        response = client.post('/api/todos',
                              data=json.dumps({'description': 'No title'}),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Title is required' in data['error']
    
    def test_create_todo_empty_title(self, client):
        """Test creating a todo with empty title returns error."""
        response = client.post('/api/todos',
                              data=json.dumps({'title': '   '}),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_create_todo_no_data(self, client):
        """Test creating a todo with no data returns error."""
        response = client.post('/api/todos',
                              data=json.dumps({}),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_create_todo_invalid_json(self, client):
        """Test creating a todo with invalid JSON returns error."""
        response = client.post('/api/todos',
                              data='invalid json',
                              content_type='application/json')
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data


class TestUpdateTodo:
    """Test cases for PUT /api/todos/<id> endpoint."""
    
    def test_update_todo_title(self, client):
        """Test updating only the title of a todo."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Original Title'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Update title
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'title': 'Updated Title'}),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Title'
        assert data['id'] == todo_id
    
    def test_update_todo_description(self, client):
        """Test updating only the description of a todo."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Todo', 'description': 'Old desc'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Update description
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'description': 'New description'}),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['description'] == 'New description'
        assert data['title'] == 'Todo'  # Title unchanged
    
    def test_update_todo_completed(self, client):
        """Test updating the completed status of a todo."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Todo'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Mark as completed
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'completed': True}),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['completed'] is True
        
        # Mark as incomplete
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'completed': False}),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['completed'] is False
    
    def test_update_todo_multiple_fields(self, client):
        """Test updating multiple fields at once."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Original'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Update multiple fields
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({
                                 'title': 'Updated',
                                 'description': 'New desc',
                                 'completed': True
                             }),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated'
        assert data['description'] == 'New desc'
        assert data['completed'] is True
    
    def test_update_nonexistent_todo(self, client):
        """Test updating a todo that doesn't exist."""
        response = client.put('/api/todos/9999',
                             data=json.dumps({'title': 'Updated'}),
                             content_type='application/json')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'
    
    def test_update_todo_empty_title(self, client):
        """Test updating a todo with empty title returns error."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Original'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Try to update with empty title
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'title': '   '}),
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Title cannot be empty' in data['error']
    
    def test_update_todo_no_data(self, client):
        """Test updating a todo with no data returns error."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Original'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Try to update with no data
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({}),
                             content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_update_todo_clear_description(self, client):
        """Test clearing description by setting it to empty string."""
        # Create a todo with description
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Todo', 'description': 'Has desc'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Clear description
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'description': ''}),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['description'] is None


class TestDeleteTodo:
    """Test cases for DELETE /api/todos/<id> endpoint."""
    
    def test_delete_todo(self, client):
        """Test deleting an existing todo."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'To Delete'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Delete the todo
        response = client.delete(f'/api/todos/{todo_id}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'message' in data
        assert 'deleted successfully' in data['message']
        
        # Verify todo is deleted
        get_response = client.get(f'/api/todos/{todo_id}')
        assert get_response.status_code == 404
    
    def test_delete_nonexistent_todo(self, client):
        """Test deleting a todo that doesn't exist."""
        response = client.delete('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'
    
    def test_delete_todo_twice(self, client):
        """Test that deleting the same todo twice returns 404 on second attempt."""
        # Create a todo
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'To Delete'}),
                                     content_type='application/json')
        todo_id = json.loads(create_response.data)['id']
        
        # Delete once
        response1 = client.delete(f'/api/todos/{todo_id}')
        assert response1.status_code == 200
        
        # Try to delete again
        response2 = client.delete(f'/api/todos/{todo_id}')
        assert response2.status_code == 404


class TestIntegrationScenarios:
    """Integration test scenarios covering multiple operations."""
    
    def test_full_crud_workflow(self, client):
        """Test complete CRUD workflow: Create, Read, Update, Delete."""
        # Create
        create_response = client.post('/api/todos',
                                     data=json.dumps({'title': 'Workflow Todo', 'description': 'Test'}),
                                     content_type='application/json')
        assert create_response.status_code == 201
        todo_id = json.loads(create_response.data)['id']
        
        # Read
        read_response = client.get(f'/api/todos/{todo_id}')
        assert read_response.status_code == 200
        
        # Update
        update_response = client.put(f'/api/todos/{todo_id}',
                                     data=json.dumps({'completed': True}),
                                     content_type='application/json')
        assert update_response.status_code == 200
        assert json.loads(update_response.data)['completed'] is True
        
        # Delete
        delete_response = client.delete(f'/api/todos/{todo_id}')
        assert delete_response.status_code == 200
        
        # Verify deletion
        verify_response = client.get(f'/api/todos/{todo_id}')
        assert verify_response.status_code == 404
    
    def test_multiple_todos_management(self, client):
        """Test managing multiple todos simultaneously."""
        # Create multiple todos
        todo_ids = []
        for i in range(5):
            response = client.post('/api/todos',
                                  data=json.dumps({'title': f'Todo {i}'}),
                                  content_type='application/json')
            todo_ids.append(json.loads(response.data)['id'])
        
        # Get all todos
        response = client.get('/api/todos')
        assert response.status_code == 200
        todos = json.loads(response.data)
        assert len(todos) == 5
        
        # Update some todos
        client.put(f'/api/todos/{todo_ids[0]}',
                  data=json.dumps({'completed': True}),
                  content_type='application/json')
        client.put(f'/api/todos/{todo_ids[2]}',
                  data=json.dumps({'completed': True}),
                  content_type='application/json')
        
        # Delete one todo
        client.delete(f'/api/todos/{todo_ids[1]}')
        
        # Verify final state
        response = client.get('/api/todos')
        todos = json.loads(response.data)
        assert len(todos) == 4
        
        completed_count = sum(1 for todo in todos if todo['completed'])
        assert completed_count == 2

# Made with Bob
