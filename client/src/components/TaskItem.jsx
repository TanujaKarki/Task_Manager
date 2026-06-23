import { Draggable } from '@hello-pangea/dnd';
import './TaskItem.css';

// Checks if a task is overdue: due date is in the past AND it's not completed
function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  // Compare date strings directly (YYYY-MM-DD format sorts correctly)
  const today = new Date().toISOString().split('T')[0];
  return task.dueDate < today;
}

// Formats a YYYY-MM-DD date string into a friendlier format like "Jun 10, 2026"
function formatDate(dateStr) {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-');
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

// TaskItem renders a single task row with checkbox, details, and action buttons.
// It now accepts an `index` prop which Draggable needs to track position in the list.
function TaskItem({ task, index, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task);

  return (
    // Draggable wraps each individual item. draggableId must be unique and stable.
    // index tells the library where this item sits in the list right now.
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <li
          className={`task-item
            ${task.completed ? 'task-item--completed' : ''}
            ${overdue ? 'task-item--overdue' : ''}
            ${snapshot.isDragging ? 'task-item--dragging' : ''}
          `}
          ref={provided.innerRef}         // required: lets the library move this DOM node
          {...provided.draggableProps}    // required: position + transition styles during drag
        >
          {/* Drag Handle — only this element starts a drag when grabbed.
              dragHandleProps is spread here instead of on the whole <li> so that
              clicks on the checkbox and buttons still work normally. */}
          <span
            className="drag-handle"
            {...provided.dragHandleProps}
            aria-label="Drag to reorder"
            title="Drag to reorder"
          >
            ≡
          </span>

          {/* Completion Toggle */}
          <label className="checkbox-wrapper" aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}>
            <input
              type="checkbox"
              className="task-checkbox"
              checked={task.completed}
              onChange={() => onToggle(task.id, !task.completed)}
            />
            <span className="checkbox-custom"></span>
          </label>

          {/* Task Content */}
          <div className="task-content">
            <h3 className="task-title">{task.title}</h3>

            {task.description && (
              <p className="task-description">{task.description}</p>
            )}

            {task.dueDate && (
              <span className={`task-due-date ${overdue ? 'task-due-date--overdue' : ''}`}>
                {overdue ? '⚠️' : '📅'} Due: {formatDate(task.dueDate)}
                {overdue && <span className="overdue-badge">Overdue</span>}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="task-actions">
            <button
              className="btn-action btn-edit"
              onClick={() => onEdit(task)}
              aria-label={`Edit task: ${task.title}`}
              title="Edit task"
            >
              ✏️
            </button>
            <button
              className="btn-action btn-delete"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete task: ${task.title}`}
              title="Delete task"
            >
              🗑️
            </button>
          </div>
        </li>
      )}
    </Draggable>
  );
}

export default TaskItem;
