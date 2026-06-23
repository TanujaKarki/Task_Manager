import { useState, useEffect } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import './App.css';

const API_BASE = 'http://localhost:5001/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // For filtering the displayed tasks
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'completed'
  const [searchQuery, setSearchQuery] = useState('');

  // When editing, we store the task object to pre-populate the form
  const [editingTask, setEditingTask] = useState(null);

  // Fetch all tasks from the server on initial load
  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/tasks`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      // Sort by the `order` field (ascending) so drag-and-drop positions are preserved
      data.sort((a, b) => a.order - b.order);
      setTasks(data);
      setError(null);
    } catch (err) {
      setError('Could not connect to the server. Make sure it is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }

  // Add a new task — called by TaskForm on submit
  async function handleAddTask(taskData) {
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });
      if (!res.ok) throw new Error('Failed to add task');
      const newTask = await res.json();
      // Append at the end — the server assigns order = tasks.length, so it goes last
      setTasks(prev => [...prev, newTask]);
    } catch (err) {
      alert('Error adding task. Please try again.');
    }
  }

  // Update an existing task — used for both edits and toggling completion
  async function handleUpdateTask(id, updates) {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update task');
      const updatedTask = await res.json();
      setTasks(prev => prev.map(t => (t.id === id ? updatedTask : t)));
      setEditingTask(null); // Close the edit form after saving
    } catch (err) {
      alert('Error updating task. Please try again.');
    }
  }

  // Delete a task after a native confirm dialog
  async function handleDeleteTask(id) {
    const confirmed = window.confirm('Are you sure you want to delete this task?');
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete task');
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      alert('Error deleting task. Please try again.');
    }
  }

  // Set the task to be edited — TaskForm reads this to pre-fill fields
  function handleEditTask(task) {
    setEditingTask(task);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancelEdit() {
    setEditingTask(null);
  }

  // Reorder tasks after a drag-and-drop action.
  // Called by TaskList with the already-reordered array and the new ID sequence.
  async function handleReorder(reorderedTasks, orderedIds) {
    // 1. Update state immediately so the UI feels instant (optimistic update)
    setTasks(reorderedTasks);

    try {
      // 2. Persist the new order on the server in the background
      await fetch(`${API_BASE}/tasks/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds }),
      });
    } catch (err) {
      // 3. If the save failed, roll back by re-fetching the true state from server
      alert('Could not save the new order. Reverting.');
      fetchTasks();
    }
  }

  // Apply filter and search on the client side
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && !task.completed) ||
      (filter === 'completed' && task.completed);
    return matchesSearch && matchesFilter;
  });

  const activeCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="title-icon">✓</span> Task Manager
          </h1>
          <p className="app-subtitle">Stay organized, stay productive</p>
        </div>
        <div className="task-stats">
          <div className="stat-card stat-active">
            <span className="stat-number">{activeCount}</span>
            <span className="stat-label">Active</span>
          </div>
          <div className="stat-card stat-completed">
            <span className="stat-number">{completedCount}</span>
            <span className="stat-label">Done</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <section className="form-section">
          <TaskForm
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            editingTask={editingTask}
            onCancelEdit={handleCancelEdit}
          />
        </section>

        <section className="list-section">
          {/* Search & Filter Controls */}
          <div className="controls">
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                aria-label="Search tasks"
              />
              {searchQuery && (
                <button className="clear-search" onClick={() => setSearchQuery('')} aria-label="Clear search">
                  ×
                </button>
              )}
            </div>

            <div className="filter-buttons" role="group" aria-label="Filter tasks">
              {['all', 'active', 'completed'].map(f => (
                <button
                  key={f}
                  className={`filter-btn ${filter === f ? 'filter-btn--active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Task List */}
          {loading ? (
            <div className="status-message">
              <div className="spinner"></div>
              <p>Loading tasks...</p>
            </div>
          ) : error ? (
            <div className="status-message error-message">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          ) : (
            <TaskList
              tasks={filteredTasks}
              onToggle={(id, completed) => handleUpdateTask(id, { completed })}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onReorder={handleReorder}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
