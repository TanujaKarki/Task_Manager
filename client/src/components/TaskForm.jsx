import { useState, useEffect } from 'react';
import './TaskForm.css';

// TaskForm handles both "Add new task" and "Edit existing task" modes.
// When `editingTask` prop is not null, the form pre-fills with that task's data.
function TaskForm({ onAddTask, onUpdateTask, editingTask, onCancelEdit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  // When the editingTask changes (user clicks Edit), populate the form fields
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setDueDate(editingTask.dueDate || '');
    } else {
      // Reset form when not editing
      setTitle('');
      setDescription('');
      setDueDate('');
    }
  }, [editingTask]);

  function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) return; // Shouldn't happen due to `required`, but just in case

    if (editingTask) {
      // We're in edit mode — call the update handler
      onUpdateTask(editingTask.id, { title, description, dueDate: dueDate || null });
    } else {
      // We're in add mode — call the add handler
      onAddTask({ title, description, dueDate: dueDate || null });
      // Clear the form after adding
      setTitle('');
      setDescription('');
      setDueDate('');
    }
  }

  const isEditing = !!editingTask;

  return (
    <div className={`task-form-card ${isEditing ? 'task-form-card--editing' : ''}`}>
      <h2 className="form-title">
        {isEditing ? '✏️ Edit Task' : '＋ Add New Task'}
      </h2>

      <form onSubmit={handleSubmit} className="task-form" noValidate>
        <div className="form-group">
          <label htmlFor="task-title" className="form-label">
            Title <span className="required">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            className="form-input"
            placeholder="What needs to be done?"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            autoFocus={isEditing}
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-desc" className="form-label">Description</label>
          <textarea
            id="task-desc"
            className="form-input form-textarea"
            placeholder="Add some details (optional)"
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-due" className="form-label">Due Date</label>
          <input
            id="task-due"
            type="date"
            className="form-input"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={!title.trim()}>
            {isEditing ? 'Save Changes' : 'Add Task'}
          </button>
          {isEditing && (
            <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
