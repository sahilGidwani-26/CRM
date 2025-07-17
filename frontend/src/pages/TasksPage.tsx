// src/pages/TasksPage.tsx
import { useState, useCallback, useMemo, useEffect } from "react";

// Define the Task interface for type safety and clarity
interface Task {
  id: string; // This will now map to MongoDB's _id
  name: string;
  description: string;
  status: "To Do" | "In Progress" | "Done";
  priority: "Low" | "Medium" | "High";
  dueDate: string; // YYYY-MM-DD format
  createdAt: string; // ISO 8601 string for consistent sorting
}

// Define the API base URL
const API_BASE_URL = "http://localhost:5000/api/tasks"; // Ensure this matches your backend's URL and port

export default function TasksPage() {
  // State for all tasks. Will be populated from the backend.
  const [tasks, setTasks] = useState<Task[]>([]);

  // Effect to fetch tasks from the backend when the component mounts
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: Task[] = await response.json();
        setTasks(data);
      } catch (error) {
        console.error("Error fetching tasks:", error);
        // Optionally display an error message to the user
      }
    };

    fetchTasks();
  }, []); // Empty dependency array means this runs once on mount

  // State for filter and search inputs
  const [filterStatus, setFilterStatus] = useState<Task["status"] | "All">(
    "All"
  );
  const [filterPriority, setFilterPriority] = useState<
    Task["priority"] | "All"
  >("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // State to manage the task being edited (null if no task is in edit mode)
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // States for the task form inputs (controlled components)
  const [taskName, setTaskName] = useState<string>("");
  const [taskDescription, setTaskDescription] = useState<string>("");
  const [taskStatus, setTaskStatus] = useState<Task["status"]>("To Do");
  const [taskPriority, setTaskPriority] = useState<Task["priority"]>("Medium");
  const [taskDueDate, setTaskDueDate] = useState<string>("");

  // Effect to populate form fields when `editingTask` changes
  useEffect(() => {
    if (editingTask) {
      setTaskName(editingTask.name);
      setTaskDescription(editingTask.description);
      setTaskStatus(editingTask.status);
      setTaskPriority(editingTask.priority);
      setTaskDueDate(editingTask.dueDate);
      setShowForm(true); // Ensure form is visible when editing
    } else {
      // Reset form fields to their default state when not editing
      setTaskName("");
      setTaskDescription("");
      setTaskStatus("To Do");
      setTaskPriority("Medium");
      setTaskDueDate("");
    }
  }, [editingTask]);

  // Centralized handler to close the form/modal
  const handleCloseForm = () => {
    setEditingTask(null);
    setShowForm(false);
  };

  // --- CRUD Operations ---

  // Handles adding a new task or updating an existing one
  const handleSubmitTask = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!taskName.trim()) {
        alert("Task name cannot be empty. Please provide a task name.");
        return;
      }

      const taskDataToSend = {
        name: taskName.trim(),
        description: taskDescription.trim(),
        status: taskStatus,
        priority: taskPriority,
        dueDate: taskDueDate,
      };

      try {
        const url = editingTask
          ? `${API_BASE_URL}/${editingTask.id}`
          : API_BASE_URL;
        const method = editingTask ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(taskDataToSend),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const resultTask: Task = await response.json();

        if (editingTask) {
          setTasks((prev) =>
            prev.map((t) => (t.id === resultTask.id ? resultTask : t))
          );
        } else {
          setTasks((prev) => [resultTask, ...prev]);
        }

        handleCloseForm(); // Close modal and reset form on success
      } catch (error) {
        console.error("Error saving task:", error);
        alert("Failed to save task. Please try again.");
      }
    },
    [
      taskName,
      taskDescription,
      taskStatus,
      taskPriority,
      taskDueDate,
      editingTask,
    ]
  );

  // Handles deleting a task
  const handleDeleteTask = useCallback(
    async (id: string) => {
      if (
        window.confirm(
          "Are you sure you want to delete this task? This action cannot be undone."
        )
      ) {
        try {
          const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE",
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          setTasks((prev) => prev.filter((task) => task.id !== id));
          if (editingTask && editingTask.id === id) {
            handleCloseForm(); // Close form if the task being edited was deleted
          }
        } catch (error) {
          console.error("Error deleting task:", error);
          alert("Failed to delete task. Please try again.");
        }
      }
    },
    [editingTask]
  );

  // Handles toggling a task's status (e.g., To Do -> In Progress -> Done -> To Do)
  const handleToggleStatus = useCallback(
    async (id: string) => {
      const taskToUpdate = tasks.find((task) => task.id === id);
      if (!taskToUpdate) return;

      const newStatus =
        taskToUpdate.status === "To Do"
          ? "In Progress"
          : taskToUpdate.status === "In Progress"
          ? "Done"
          : "To Do";

      try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const updatedTask: Task = await response.json();
        setTasks((prev) =>
          prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
        );
      } catch (error) {
        console.error("Error toggling task status:", error);
        alert("Failed to update status. Please try again.");
      }
    },
    [tasks]
  );

  // --- Filtering, Searching, and Sorting Logic ---
  const filteredAndSearchedTasks = useMemo(() => {
    let result = tasks;

    if (filterStatus !== "All") {
      result = result.filter((task) => task.status === filterStatus);
    }
    if (filterPriority !== "All") {
      result = result.filter((task) => task.priority === filterPriority);
    }
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (task) =>
          task.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          task.description.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    return result.sort((a, b) => {
      const statusOrder = { "To Do": 3, "In Progress": 2, Done: 1 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[b.status] - statusOrder[a.status];
      }
      const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      if (dateA !== dateB) return dateA - dateB;

      const priorityOrder = { High: 3, Medium: 2, Low: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks, filterStatus, filterPriority, searchTerm]);

  // --- UI Styles ---
  const inputStyle =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";
  const primaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 bg-gray-900 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2";
  const secondaryButton =
    "inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 bg-gray-200 text-gray-800 hover:bg-gray-300";

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Tasks</h1>
      </header>

      <div className="max-w-full mx-auto">
        {/* Filters and Action Buttons Section */}
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className={labelStyle}>
              Search Tasks
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className={inputStyle}
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterStatus" className={labelStyle}>
              Status
            </label>
            <select
              id="filterStatus"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as Task["status"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Statuses</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterPriority" className={labelStyle}>
              Priority
            </label>
            <select
              id="filterPriority"
              value={filterPriority}
              onChange={(e) =>
                setFilterPriority(e.target.value as Task["priority"] | "All")
              }
              className={inputStyle}
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStatus("All");
                setFilterPriority("All");
                setSearchTerm("");
              }}
              className={secondaryButton}
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingTask(null);
                setShowForm(true);
              }}
              className={primaryButton}
            >
              Add New Task
            </button>
          </div>
        </div>

        {/* Task Form Modal */}
        {showForm && (
          <div className="overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full md:inset-0 h-full max-h-full bg-gray-900/10">
            <div className="relative p-4 w-full max-w-2xl max-h-full">
              {/* Modal content */}
              <div className="relative bg-white rounded-lg shadow-sm">
                {/* Modal header */}
                <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {editingTask ? "Edit Task" : "Add Task"}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center"
                  >
                    <svg
                      className="w-3 h-3"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 14 14"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                      />
                    </svg>
                    <span className="sr-only">Close modal</span>
                  </button>
                </div>
                {/* Modal body */}
                <form onSubmit={handleSubmitTask} className="p-4 md:p-5">
                  <div className="grid gap-6">
                    <div>
                      <label htmlFor="taskName" className={labelStyle}>
                        Task Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="taskName"
                        value={taskName}
                        onChange={(e) => setTaskName(e.target.value)}
                        placeholder="e.g., Follow up with client ABC"
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="taskDescription" className={labelStyle}>
                        Description
                      </label>
                      <textarea
                        id="taskDescription"
                        value={taskDescription}
                        onChange={(e) => setTaskDescription(e.target.value)}
                        placeholder="Provide a detailed description..."
                        className={`${inputStyle} min-h-[80px]`}
                      ></textarea>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label htmlFor="taskStatus" className={labelStyle}>
                          Status
                        </label>
                        <select
                          id="taskStatus"
                          value={taskStatus}
                          onChange={(e) =>
                            setTaskStatus(e.target.value as Task["status"])
                          }
                          className={inputStyle}
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="taskPriority" className={labelStyle}>
                          Priority
                        </label>
                        <select
                          id="taskPriority"
                          value={taskPriority}
                          onChange={(e) =>
                            setTaskPriority(e.target.value as Task["priority"])
                          }
                          className={inputStyle}
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="taskDueDate" className={labelStyle}>
                          Due Date
                        </label>
                        <input
                          type="date"
                          id="taskDueDate"
                          value={taskDueDate}
                          onChange={(e) => setTaskDueDate(e.target.value)}
                          className={inputStyle}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                    <button type="submit" className={primaryButton}>
                      {editingTask ? "Update Task" : "Add Task"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Task List Section */}
        <h2 className="text-xl font-bold text-gray-800 mb-4">Task List</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSearchedTasks.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No tasks found!</p>
              <p>Adjust your filters or add a new task to get started.</p>
            </div>
          ) : (
            filteredAndSearchedTasks.map((task) => (
              <div
                key={task.id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col transition-all hover:shadow-md ${
                  editingTask?.id === task.id ? "ring-2 ring-gray-900" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900 pr-2">
                    {task.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      task.priority === "High"
                        ? "bg-red-100 text-red-800"
                        : task.priority === "Medium"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
                <p className="text-gray-600 mb-4 text-sm flex-grow">
                  {task.description || "No description provided."}
                </p>
                <div className="text-xs text-gray-500 mb-4 pt-3 border-t">
                  Due:{" "}
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString("en-US", {
                        timeZone: "UTC",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "N/A"}
                </div>
                <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-3 border-t">
                  <button
                    onClick={() => handleToggleStatus(task.id)}
                    className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                      task.status === "Done"
                        ? "bg-green-100 text-green-800 hover:bg-green-200"
                        : task.status === "In Progress"
                        ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                        : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                    }`}
                  >
                    {task.status}
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingTask(task)}
                      className="h-8 px-3 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="h-8 px-3 text-xs bg-red-100 text-red-700 hover:bg-red-200 rounded-md"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
