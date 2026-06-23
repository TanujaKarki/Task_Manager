import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import TaskItem from './TaskItem';
import './TaskList.css';

// TaskList renders the array of filtered tasks, or a friendly empty state message.
// It owns the drag-and-drop context so all drag logic lives in one place.
function TaskList({ tasks, onToggle, onEdit, onDelete, onReorder }) {

  // onDragEnd is called by the library when the user drops a dragged item.
  // `result` contains where the drag started (source) and where it ended (destination).
  function onDragEnd(result) {
    // If the item was dropped outside any droppable area, do nothing
    if (!result.destination) return;

    const sourceIndex = result.source.index;
    const destIndex = result.destination.index;

    // If dropped back in the same position, nothing changed
    if (sourceIndex === destIndex) return;

    // 1. Create a shallow copy of the tasks array so we don't mutate state directly
    const reordered = Array.from(tasks);

    // 2. Remove the dragged item from its original position...
    const [movedItem] = reordered.splice(sourceIndex, 1);

    // ...and insert it at the new position
    reordered.splice(destIndex, 0, movedItem);

    // 3. Extract just the IDs in their new sequence to send to the backend
    const orderedIds = reordered.map(t => t.id);

    // 4. Tell the parent (App.jsx) to update state immediately and persist to server
    onReorder(reordered, orderedIds);
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📋</div>
        <h3 className="empty-state-title">No tasks found</h3>
        <p className="empty-state-subtitle">
          Try adjusting your filters or add a new task above.
        </p>
      </div>
    );
  }

  return (
    // DragDropContext is the top-level wrapper. It must wrap everything that
    // participates in drag-and-drop. onDragEnd fires when a drag action finishes.
    <DragDropContext onDragEnd={onDragEnd}>
      {/* Droppable defines a region where draggable items can be dropped into.
          droppableId just needs to be a unique string on the page. */}
      <Droppable droppableId="task-list">
        {(provided) => (
          <ul
            className="task-list"
            ref={provided.innerRef}          // lets the library track this DOM element
            {...provided.droppableProps}     // data attributes the library needs internally
            aria-label="Task list"
          >
            {tasks.map((task, index) => (
              <TaskItem
                key={task.id}
                task={task}
                index={index}               // Draggable needs this to know its position
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
            {/* placeholder reserves space for the item being dragged
                so the list doesn't collapse while dragging */}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>
    </DragDropContext>
  );
}

export default TaskList;
