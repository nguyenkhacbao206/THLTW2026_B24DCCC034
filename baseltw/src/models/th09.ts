import { useState, useCallback, useEffect } from 'react';

export namespace TH09 {
  export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
  export type TaskPriority = 'High' | 'Medium' | 'Low';

  export interface Task {
    id: string;
    title: string;
    description: string;
    deadline: string; // ISO date string
    priority: TaskPriority;
    status: TaskStatus;
    tags: string[];
  }
}

export default () => {
  const [tasks, setTasks] = useState<TH09.Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('th09_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse tasks from localStorage', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to LocalStorage on tasks change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('th09_tasks', JSON.stringify(tasks));
    }
  }, [tasks, isLoaded]);

  const addTask = useCallback((task: Omit<TH09.Task, 'id'>) => {
    const newTask: TH09.Task = {
      ...task,
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
    };
    setTasks((prev) => [...prev, newTask]);
  }, []);

  const editTask = useCallback((id: string, updatedTask: Partial<TH09.Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedTask } : t))
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.map(t => t.id === id ? { ...t, status: 'DONE' } as any : t));
    // Actually, delete should remove
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const changeTaskStatus = useCallback((id: string, newStatus: TH09.TaskStatus, newIndex?: number) => {
    setTasks((prev) => {
      const taskIndex = prev.findIndex((t) => t.id === id);
      if (taskIndex === -1) return prev;

      const taskToMove = { ...prev[taskIndex], status: newStatus };
      const newTasks = [...prev];
      newTasks.splice(taskIndex, 1); // remove from old position

      if (newIndex !== undefined) {
        // Find the absolute index in the array where it should be inserted
        // We only know the relative index within the newStatus group.
        let insertAt = newTasks.length; // Default to end
        let currentStatusCount = 0;
        
        for (let i = 0; i < newTasks.length; i++) {
          if (newTasks[i].status === newStatus) {
            if (currentStatusCount === newIndex) {
              insertAt = i;
              break;
            }
            currentStatusCount++;
          }
        }
        
        // If we reached the end of the matching status items and currentStatusCount === newIndex,
        // it means we should insert after the last item of that status.
        // Actually the logic above handles `insertAt` by breaking at the exact index or falling to the end.
        // Let's improve the insertion point logic.
        if (currentStatusCount <= newIndex) {
            // If the item needs to be at the end of the specific status group:
            let lastStatusIndex = -1;
            for (let i = 0; i < newTasks.length; i++) {
                if (newTasks[i].status === newStatus) lastStatusIndex = i;
            }
            if (lastStatusIndex !== -1) {
                insertAt = lastStatusIndex + 1;
            } else {
                // No items with this status yet
                insertAt = newTasks.length;
            }
        }
        newTasks.splice(insertAt, 0, taskToMove);
      } else {
        newTasks.push(taskToMove);
      }

      return newTasks;
    });
  }, []);

  // Alternative straightforward status change for Drag and Drop
  const moveTask = useCallback((sourceIndex: number, destinationIndex: number, draggableId: string, sourceStatus: TH09.TaskStatus, destinationStatus: TH09.TaskStatus) => {
    setTasks(prevTasks => {
        const result = Array.from(prevTasks);
        const taskIndex = result.findIndex(t => t.id === draggableId);
        if (taskIndex === -1) return prevTasks;
        
        const [removed] = result.splice(taskIndex, 1);
        removed.status = destinationStatus;

        // Reinsert based on destinationIndex within the specific status group
        let insertIndex = result.length; // Default to end of whole list
        let itemsInDestStatus = 0;

        for (let i = 0; i < result.length; i++) {
            if (result[i].status === destinationStatus) {
                if (itemsInDestStatus === destinationIndex) {
                    insertIndex = i;
                    break;
                }
                itemsInDestStatus++;
            }
        }
        
        // If it should go to the end of the dest status group
        if (itemsInDestStatus <= destinationIndex) {
             let lastIndex = -1;
             for (let i = 0; i < result.length; i++) {
                 if (result[i].status === destinationStatus) lastIndex = i;
             }
             if (lastIndex !== -1) insertIndex = lastIndex + 1;
        }

        result.splice(insertIndex, 0, removed);
        return result;
    });
  }, []);

  return {
    tasks,
    addTask,
    editTask,
    deleteTask,
    changeTaskStatus,
    moveTask,
  };
};
