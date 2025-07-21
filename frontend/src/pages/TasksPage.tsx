import React, {useState, useMemo, useEffect} from "react";
import type {Task} from "@/redux/apis/taskApi";
import {
  useAddTaskMutation,
  useDeleteTaskMutation,
  useGetTasksQuery,
  useUpdateTaskMutation,
} from "@/redux/apis/taskApi";

const users = [
  {
    _id: {$oid: "64d01a1ef1c9a0a5d3000002"},
    name: "Bob Smith",
    email: "bob@example.com",
    password: "SecurePass456!",
    role: "user",
    tenantId: {$oid: "66a7c0a701f1f1f1f1f1f101"},
  },
  {
    _id: {$oid: "64d01a1ef1c9a0a5d3000003"},
    name: "Carol Williams",
    email: "carol@example.com",
    password: "MyPass789#",
    role: "editor",
    tenantId: {$oid: "66a7c0a701f1f1f1f1f1f101"},
  },
  {
    _id: {$oid: "64d01a1ef1c9a0a5d3000004"},
    name: "David Brown",
    email: "david@example.com",
    password: "ChangeMe123!",
    role: "moderator",
    tenantId: {$oid: "66a7c0a701f1f1f1f1f1f101"},
  },
  {
    _id: {$oid: "64d01a1ef1c9a0a5d3000005"},
    name: "Eve Davis",
    email: "eve@example.com",
    password: "StrongPass!99",
    role: "admin",
    tenantId: {$oid: "66a7c0a701f1f1f1f1f1f101"},
  },
  {
    _id: {$oid: "64d01a1ef1c9a0a5d3000006"},
    name: "Frank Miller",
    email: "frank@example.com",
    password: "Welcome123@",
    role: "user",
    tenantId: {$oid: "66a7c0a701f1f1f1f1f1f101"},
  },
];

const TasksPage: React.FC = () => {
  const {data: tasksData = [], isLoading, isError} = useGetTasksQuery();
  const [addTask] = useAddTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterPriority, setFilterPriority] = useState<string>("All");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [taskName, setTaskName] = useState("");
  const [taskAssignedTo, setTaskAssignedTo] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskStatus, setTaskStatus] = useState<Task["status"]>("open");
  const [taskPriority, setTaskPriority] = useState<Task["priority"]>("low");

  useEffect(() => {
    setTasks(tasksData);
  }, [tasksData]);

  useEffect(() => {
    if (editingTask) {
      setTaskName(editingTask.title);
      setTaskAssignedTo(editingTask.assignedTo?._id);
      setTaskDescription(editingTask.description);
      setTaskStatus(editingTask.status);
      setTaskPriority(editingTask.priority);
      setTaskDueDate(editingTask.dueDate?.slice(0, 10) || "");
      setShowForm(true);
    }
  }, [editingTask]);

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
    setTaskName("");
    setTaskAssignedTo("");
    setTaskDescription("");
    setTaskStatus("open");
    setTaskPriority("low");
    setTaskDueDate("");
  };

  const handleSubmitTask = async (e: React.FormEvent) => {
    e.preventDefault();

    const taskPayload = {
      assignedTo: "64d01a1ef1c9a0a5d3000001", // Replace with actual user ID
      title: taskName,
      description: taskDescription,
      status: taskStatus,
      priority: taskPriority,
      dueDate: taskDueDate,
    };

    console.log("taskPayload", taskPayload);

    if (editingTask) {
      await updateTask({_id: editingTask._id, ...taskPayload});
    } else {
      await addTask(taskPayload);
    }

    handleCloseForm();
  };

  const handleDeleteTask = async (taskId: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      await deleteTask({id: taskId});
    }
  };

  const filteredAndSearchedTasks = useMemo(() => {
    if (!Array.isArray(tasks)) return [];

    let result = [...tasks];

    if (filterStatus !== "All") {
      result = result.filter((task) => task.status === filterStatus);
    }

    if (filterPriority !== "All") {
      result = result.filter((task) => task.priority === filterPriority);
    }

    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(lower) ||
          task.description.toLowerCase().includes(lower)
      );
    }

    return result.sort((a, b) => {
      const statusOrder: Record<Task["status"], number> = {
        open: 0,
        "in-progress": 1,
        completed: 2,
      };

      const priorityOrder: Record<Task["priority"], number> = {
        high: 3,
        medium: 2,
        low: 1,
      };

      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[b.status] - statusOrder[a.status];
      }

      const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      if (dateA !== dateB) return dateA - dateB;

      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks, filterStatus, filterPriority, searchTerm]);

  if (isLoading) return <p>Loading tasks...</p>;
  if (isError) return <p>Failed to load tasks.</p>;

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
            <label
              htmlFor="search"
              className={labelStyle}
            >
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
            <label
              htmlFor="filterStatus"
              className={labelStyle}
            >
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
              <option value="open">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Done</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label
              htmlFor="filterPriority"
              className={labelStyle}
            >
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
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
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
                <form
                  onSubmit={handleSubmitTask}
                  className="p-4 md:p-5"
                >
                  <div className="grid gap-6">
                    <div>
                      <label
                        htmlFor="taskName"
                        className={labelStyle}
                      >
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
                      <label
                        htmlFor="taskAssignedTo"
                        className={labelStyle}
                      >
                        --Choose User--
                      </label>
                      <select
                        id="taskAssignedTo"
                        onChange={(e) => setTaskAssignedTo(e.target.value)}
                        value={taskAssignedTo}
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                      >
                        <option value="">-- Choose User --</option>
                        {users.map((user) => (
                          <option
                            key={user._id.$oid}
                            value={user._id.$oid}
                          >
                            {user.name} ({user.role})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="taskDescription"
                        className={labelStyle}
                      >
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
                        <label
                          htmlFor="taskStatus"
                          className={labelStyle}
                        >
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
                          <option value="open">To Do</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Done</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="taskPriority"
                          className={labelStyle}
                        >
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
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="taskDueDate"
                          className={labelStyle}
                        >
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
                    <button
                      type="submit"
                      className={primaryButton}
                    >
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

        {filteredAndSearchedTasks.length === 0 ? (
          <div className="text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
            <p className="text-xl font-semibold mb-2">No tasks found!</p>
            <p>Adjust your filters or add a new task to get started.</p>
          </div>
        ) : (
          <div className="w-full">
            {/* Mobile cards (shown on small screens) */}
            <div className="md:hidden space-y-4">
              {filteredAndSearchedTasks.map((task) => (
                <div
                  key={task._id}
                  className={`border rounded-lg p-4 shadow-sm transition-all ${
                    editingTask?._id === task._id ? "ring-2 ring-gray-900" : ""
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-sm font-bold text-gray-900">
                      {task.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        task.priority === "high"
                          ? "bg-red-100 text-red-800"
                          : task.priority === "medium"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {task.description || "No description provided."}
                  </p>
                  <p className="text-sm text-gray-500 mb-2">
                    Due:{" "}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString("en-US", {
                          timeZone: "UTC",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "N/A"}
                  </p>
                  <div className="flex items-center justify-between">
                    <button
                      className={`text-xs px-2 py-1 rounded-md font-semibold transition-colors ${
                        task.status === "completed"
                          ? "bg-green-100 text-green-800 hover:bg-green-200"
                          : task.status === "in-progress"
                          ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                          : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                      }`}
                    >
                      {task.status === "open"
                        ? "To Do"
                        : task.status === "completed"
                        ? "Done"
                        : "In Progress"}
                    </button>
                    <div className="space-x-2">
                      <button
                        onClick={() => setEditingTask(task)}
                        className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task._id)}
                        className="text-xs px-3 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded-md"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Table for md+ screens */}
            <div className="hidden md:block overflow-x-auto rounded-lg border shadow-sm mt-6">
              <table className="min-w-full divide-y divide-gray-200 bg-white">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      SR.
                    </th>
                    <th className="px-1 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assingn To
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-12 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAndSearchedTasks.map((task, index) => (
                    <tr
                      key={task._id}
                      className={`transition-all ${
                        editingTask?._id === task._id
                          ? "ring-2 ring-gray-900"
                          : ""
                      }`}
                    >
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {index + 1}
                      </td>
                      <td className="px-1 py-3 text-sm font-medium text-gray-900">
                        {task.title}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {task?.assignedTo?.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {task.description || "No description provided."}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                            task.priority === "high"
                              ? "bg-red-100 text-red-800"
                              : task.priority === "medium"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {task.priority.charAt(0).toUpperCase() +
                            task.priority.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString("en-US", {
                              timeZone: "UTC",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                            task.status === "completed"
                              ? "bg-green-100 text-green-800 hover:bg-green-200"
                              : task.status === "in-progress"
                              ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                              : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                          }`}
                        >
                          {task.status === "open"
                            ? "To Do"
                            : task.status === "completed"
                            ? "Done"
                            : "In Progress"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-sm text-right space-x-2">
                        <button
                          onClick={() => setEditingTask(task)}
                          className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="px-3 py-1 text-xs bg-red-100 text-red-700 hover:bg-red-200 rounded-md"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TasksPage;
