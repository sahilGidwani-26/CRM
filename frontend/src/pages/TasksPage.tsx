import React, { useState, useMemo, useEffect, useContext } from "react";
import type { Task } from "@/redux/apis/taskApi";
import {
  useAddTaskMutation,
  useDeleteTaskMutation,
  useGetTasksQuery,
  useUpdateTaskMutation,
} from "@/redux/apis/taskApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthContext } from "@/contexts/AuthContext";
import { DialogDescription } from "@radix-ui/react-dialog";
import { FaEdit, FaRegEye } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { toast } from "react-toastify";


//Adding employee interface
interface Employee {
  _id: string;
  name: string;
  email:string;
  role? : "admin" | "sales" | "technician"
}

interface User {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
}
// const users = [
//   {
//     _id: { $oid: "64d01a1ef1c9a0a5d3000002" },
//     name: "Bob Smith",
//     email: "bob@example.com",
//     password: "SecurePass456!",
//     role: "user",
//     tenantId: { $oid: "66a7c0a701f1f1f1f1f1f101" },
//   },
//   {
//     _id: { $oid: "64d01a1ef1c9a0a5d3000003" },
//     name: "Carol Williams",
//     email: "carol@example.com",
//     password: "MyPass789#",
//     role: "editor",
//     tenantId: { $oid: "66a7c0a701f1f1f1f1f1f101" },
//   },
//   {
//     _id: { $oid: "64d01a1ef1c9a0a5d3000004" },
//     name: "David Brown",
//     email: "david@example.com",
//     password: "ChangeMe123!",
//     role: "moderator",
//     tenantId: { $oid: "66a7c0a701f1f1f1f1f1f101" },
//   },
//   {
//     _id: { $oid: "64d01a1ef1c9a0a5d3000005" },
//     name: "Eve Davis",
//     email: "eve@example.com",
//     password: "StrongPass!99",
//     role: "admin",
//     tenantId: { $oid: "66a7c0a701f1f1f1f1f1f101" },
//   },
//   {
//     _id: { $oid: "64d01a1ef1c9a0a5d3000006" },
//     name: "Frank Miller",
//     email: "frank@example.com",
//     password: "Welcome123@",
//     role: "user",
//     tenantId: { $oid: "66a7c0a701f1f1f1f1f1f101" },
//   },
// ];

const TasksPage: React.FC = () => {
  const {token, tenant} = useContext(AuthContext);
  // const token = localStorage.getItem('token');
  // const tenantId = localStorage.getItem('tenantId');
  const tenantId = tenant?.id;
  const shouldskip = !token || !tenant?.id;
  const { data: tasksData = [], isLoading: isLoadingTasks, isError } = useGetTasksQuery(undefined, {
    skip: shouldskip,
  });
  console.log("3. Data received in TasksPage component (tasksData):", tasksData);

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);

  useEffect(() => {
    const fetchEmployees = async () => {
      if(!token || !tenantId) return;
      try{
        setIsLoadingEmployees(true);
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/employees`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "x-tenant-id": tenantId,
          },
        });
        if (!response.ok) {
          toast.error("Failed to fetch employees");
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const employeesData = await response.json();
        setEmployees(employeesData.data || []);
      } catch (error: any) {
        toast.error(error.message || "Error fetching employees");
        console.error("Error fetch Employees", error);
      }finally{
        setIsLoadingEmployees(false);
      }
    };
    fetchEmployees();
  }, [])
  // console.log("--- RTK Query Hook Results ---");
  // console.log("Is Loading:", isLoading);
  // console.log("Is Error:", isError);
  // console.log("Raw tasksData from API:", tasksData);
  const [addTask] = useAddTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();

  // const [tasks, setTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterPriority, setFilterPriority] = useState<string>("All");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewingTask, setViewingTask] = useState<Task | null>(null); // New state for view dialog


  const [taskName, setTaskName] = useState("");
  const [taskAssignedTo, setTaskAssignedTo] = useState<User>();
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskStatus, setTaskStatus] = useState<Task["status"]>("open");
  const [taskPriority, setTaskPriority] = useState<Task["priority"]>("low");
  useEffect(() => {
  console.log("DEBUG 4: taskAssignedTo state has been updated to:", taskAssignedTo);
}, [taskAssignedTo]);


  // useEffect(() => {
    // setTasks(tasks);
  // }, [tasks]);

  // useEffect(() => {
  //   if (JSON.stringify(tasksData) !== JSON.stringify(tasksData)) {
  //     setTasks(tasksData);
  //   }
  // }, [tasksData]);

  useEffect(() => {
    if (editingTask) {
      setTaskName(editingTask.title);
      const assignedToId = typeof editingTask.assignedTo === "string" ? editingTask.assignedTo : editingTask.assignedTo?._id;

      if (assignedToId) {
        // Find the full employee object from the employees list
        const assignedEmployee = employees.find(
          (emp) => emp._id === assignedToId
        );

        if (assignedEmployee) {
          // Set the state with the found employee object to ensure consistency
          setTaskAssignedTo({
            _id: assignedEmployee._id,
            name: assignedEmployee.name,
            email: assignedEmployee.email,
            role: assignedEmployee.role ?? "",
          });
        } else {
          // If the assigned employee is not in the list, clear the selection
          setTaskAssignedTo(undefined);
        }
      } else {
        setTaskAssignedTo(undefined);
      }
      // setTaskAssignedTo( editingTask.assignedTo);
      setTaskDescription(editingTask.description || "");
      setTaskStatus(editingTask.status || "open");
      setTaskPriority(editingTask.priority || "low");
      setTaskDueDate(editingTask.dueDate?.slice(0, 10) || "");
      setShowForm(true);
    }
  }, [editingTask, employees]);

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
    setTaskName("");
    setTaskAssignedTo(undefined);
    setTaskDescription("");
    setTaskStatus("open");
    setTaskPriority("low");
    setTaskDueDate("");
  };

  const handleSubmitTask = async (e: React.FormEvent) => {
    e.preventDefault();

    // const taskPayload = {
    //   assignedTo: taskAssignedTo?._id, // Default to first user if not selected
    //   title: taskName,
    //   description: taskDescription,
    //   status: taskStatus as Task["status"],
    //   priority: taskPriority as Task["priority"],
    //   dueDate: taskDueDate,
    // };

    // try {
    //   if (editingTask) {
    //     await updateTask({ _id: editingTask._id, ...taskPayload });
        type TaskPayload = {
      assignedTo?: string;
      title: string;
      description: string;
      status: Task["status"];
      priority: Task["priority"];
      dueDate: string;
      assignedBy?: string; // Add assignedBy to the type
    };

    const taskPayload: TaskPayload = {
      assignedTo: taskAssignedTo?._id,
      title: taskName,
      description: taskDescription,
      status: taskStatus as Task["status"],
      priority: taskPriority as Task["priority"],
      dueDate: taskDueDate,
    };

    try {
      if (editingTask) {
        // --- START: MODIFIED LOGIC ---
        // If we are editing, we must preserve the original 'assignedBy' field.
        const updatePayload = {
          ...taskPayload,
          assignedBy: editingTask.assignedBy?._id, // Keep the original assigner
        };
        await updateTask({ _id: editingTask._id, ...updatePayload });

      } else {
        await addTask(taskPayload as any);
      }
      toast.success(`Task ${editingTask ? "updated" : "added"} successfully`);
      handleCloseForm();
    } catch (error: any) {
      toast.error(error.message || "Error saving task");
      console.error("Failed to save task:", error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      try {
        await deleteTask({ id: taskId });
        toast.success("Task deleted successfully");
      } catch (error: any) {
        toast.error(error.message || "Error deleting task");
        console.error("Failed to delete task:", error);
      }
    }
  };

  const filteredAndSearchedTasks = useMemo(() => {
    if (!Array.isArray(tasksData)) return [];

    let result = [...tasksData];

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
          (task.description?.toLowerCase().includes(lower) || false)
      );
    }
    return result;
    // return result.sort((a, b) => {
    //   const statusOrder: Record<Task["status"], number> = {
    //     open: 0,
    //     "in-progress": 1,
    //     completed: 2,
    //   };

    //   const priorityOrder: Record<Task["priority"], number> = {
    //     high: 3,
    //     medium: 2,
    //     low: 1,
    //   };

    //   if (statusOrder[a.status] !== statusOrder[b.status]) {
    //     return statusOrder[b.status] - statusOrder[a.status];
    //   }

    //   const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    //   const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    //   if (dateA !== dateB) return dateA - dateB;

    //   if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
    //     return priorityOrder[b.priority] - priorityOrder[a.priority];
    //   }

    //   return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    // });
  }, [tasksData , filterStatus, filterPriority, searchTerm]);
  // console.log("Filtered tasks to be rendered:", filteredAndSearchedTasks);
  // console.log("4. Final data to be rendered (filteredAndSearchedTasks):", filteredAndSearchedTasks);
  // console.log("--- DEBUG: Employees data available for dropdown ---", employees);
  console.log("Structure of tasks data:", filteredAndSearchedTasks);


  if (isLoadingTasks || isLoadingEmployees) return <p>Loading tasks...</p>;
  if (isError) return <p>Failed to load tasks.</p>;

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
      <header className="flex justify-between items-center mb-8 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-800">Tasks</h1>
      </header>

      <div className="max-w-full mx-auto">
        <div className="mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search Tasks
            </label>
            <Input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title or description..."
            />
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterStatus" className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <Select
              value={filterStatus}
              onValueChange={(value) => setFilterStatus(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="open">To Do</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Done</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-[160px]">
            <label htmlFor="filterPriority" className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <Select
              value={filterPriority}
              onValueChange={(value) => setFilterPriority(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Priorities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Priorities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setFilterStatus("All");
                setFilterPriority("All");
                setSearchTerm("");
              }}
            >
              Clear Filters
            </Button>
            <Button
              onClick={() => {
                setEditingTask(null);
                setShowForm(true);
              }}
            >
              Add New Task
            </Button>
          </div>
        </div>

        {showForm && (
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTask ? "Edit Task" : "Add Task"}</DialogTitle>
                <DialogDescription>
                  Fill out the details for your task below.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmitTask} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="taskName" className="block text-sm font-medium text-gray-700">
                      Task Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="taskName"
                      value={taskName}
                      onChange={(e) => setTaskName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="taskAssignedTo" className="block text-sm font-medium text-gray-700">
                      Assigned To <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={taskAssignedTo?._id || ""}
                      onValueChange={(value) => {
                        console.log("DEBUG 1: Dropdown value changed. Selected ID:", value);
                        const selectedEmployee = employees.find(emp => emp._id === value);
                        console.log("DEBUG 2: Found employee object:", selectedEmployee);

                        if (selectedEmployee) {
                          setTaskAssignedTo({
                            _id: selectedEmployee._id,
                            name: selectedEmployee.name,
                            email: selectedEmployee.email,
                            role: selectedEmployee.role ?? "",
                          });
                          // console.log("DEBUG 3: Attempting to set state with:", newUserObject);
                          // setTaskAssignedTo(newUserObject);

                        } else {
                                // console.log("DEBUG 3: Employee not found! Clearing selection.");

                          setTaskAssignedTo(undefined);
                        }
                      }}
                      required
                    >
                      <SelectTrigger id="taskAssignedTo">
                        <SelectValue placeholder="Select Employee" />
                      </SelectTrigger>
                      <SelectContent>
                        {/* {users.map((user) => (
                          <SelectItem key={user._id.$oid} value={user._id.$oid}>
                            {user.name}
                          </SelectItem>
                        ))} */}
                        {/* <SelectItem value="assign" disabled>Select Employee</SelectItem> */}
                        {employees.map((employee) => {
                         return <SelectItem key={employee._id} value={employee._id}>
                            {employee.name}
                          </SelectItem>
                          })}
                      </SelectContent>  
                    </Select>
                    {/* {!taskAssignedTo && (
                      <p className="text-red-500 text-xs mt-1">Please select an employee</p>
                    )} */}
                  </div>
                  <div>
                    <label htmlFor="taskDueDate" className="block text-sm font-medium text-gray-700">
                      Due Date <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="taskDueDate"
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="taskStatus" className="block text-sm font-medium text-gray-700">
                      Status
                    </label>
                    <Select
                      value={taskStatus}
                      onValueChange={(value) => setTaskStatus(value as Task["status"])}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">To Do</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="completed">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="taskDescription" className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <Input
                      id="taskDescription"
                      value={taskDescription}
                      onChange={(e) => setTaskDescription(e.target.value)}
                      placeholder="Enter task description"
                      aria-rowcount={4}
                      aria-colcount={4}
                     />
                      {/* <textarea
                        id="taskDescription"
                        value={taskDescription}
                        onChange={(e) => setTaskDescription(e.target.value)}
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 min-h-[100px]"
                        placeholder="Enter task description..." */}
                      {/* /> */}

                    
                  </div>
                  <div>
                    <label htmlFor="taskPriority" className="block text-sm font-medium text-gray-700">
                      Priority
                    </label>
                    <Select
                      value={taskPriority}
                      onValueChange={(value) => setTaskPriority(value as Task["priority"])}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleCloseForm}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={!taskName || !taskAssignedTo || !taskDueDate}>
                    {editingTask ? "Update Task" : "Add Task"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSearchedTasks.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-16 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-xl font-semibold mb-2">No tasks found!</p>
              <p>Adjust your filters or add a new task.</p>
            </div>
          ) : (
            filteredAndSearchedTasks.map((task) => (
              <div
                key={task._id}
                className={`bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col transition-all hover:shadow-md ${editingTask?._id === task._id ? "ring-2 ring-gray-900" : ""
                  }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-md font-bold text-gray-900">{task.title}</h3>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${task.status === "completed"
                      ? "bg-green-100 text-green-800"
                      : task.status === "in-progress"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-gray-100 text-gray-800"
                      }`}
                  >
                    {task.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-2 text-sm">
                  {task.description || "No description"}
                </p>
                <div className="text-xs text-gray-500 mb-4 flex-grow">
                  <p>
                    <strong>Assigned to:</strong>{" "}
                    {users.find((u) => u._id.$oid === task.assignedTo?._id)?.name ||
                      "Unassigned"}
                  </p>
                  <p>
                    <strong>Due:</strong>{" "}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })
                      : "No due date"}
                  </p>
                  <p>
                    <strong>Priority:</strong> {task.priority}
                  </p>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTask(task)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteTask(task._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div> */}
        {/* View Task Dialog */}
        {viewingTask && (
          <Dialog open={!!viewingTask} onOpenChange={(isOpen) => !isOpen && setViewingTask(null)}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Task Details</DialogTitle>
                <DialogDescription>
                  Viewing all details for the selected task.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4 text-sm">
                <div>
                  <h4 className="font-semibold text-gray-800">Title</h4>
                  <p className="text-gray-600">{viewingTask.title}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Description</h4>
                  <p className="text-gray-600 whitespace-pre-wrap">
                    {viewingTask.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-800">Assigned To</h4>
                    <p className="text-gray-600">
                      {employees.find((emp) => emp._id === (typeof viewingTask.assignedTo === "string" ? viewingTask.assignedTo : viewingTask.assignedTo?._id))?.name || "Unassigned"}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Assigned By</h4>
                    <p className="text-gray-600">{viewingTask.assignedBy?.name || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Status</h4>
                    <p className="text-gray-600 capitalize">{viewingTask.status.replace('-', ' ')}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Priority</h4>
                    <p className="text-gray-600 capitalize">{viewingTask.priority}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Due Date</h4>
                    <p className="text-gray-600">
                      {viewingTask.dueDate
                        ? new Date(viewingTask.dueDate).toLocaleDateString("en-IN" , {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          timeZone: 'Asia/Kolkata'
                        }): "No Due Date"
                      }
                    </p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setViewingTask(null)}>
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
        {/* Start of replacement code */}
      <div className="relative overflow-x-auto border shadow-sm sm:rounded-lg">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">
                Task Title
              </th>
              <th scope="col" className="px-6 py-3">
                Status
              </th>
              <th scope="col" className="px-6 py-3">
                Assigned By
              </th>
              <th scope="col" className="px-6 py-3">
                Assigned To
              </th>
              <th scope="col" className="px-6 py-3">
                Priority
              </th>
              <th scope="col" className="px-6 py-3">
                Due Date
              </th>
              <th scope="col" className="px-6 py-3 pl-27">
                <span className="">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSearchedTasks.length === 0 ? (
              <tr className="bg-white border-b">
                <td colSpan={6} className="px-6 py-16 text-center text-gray-500">
                  <p className="text-xl font-semibold mb-2">No tasks found!</p>
                  <p>Adjust your filters or add a new task.</p>
                </td>
              </tr>
            ) : (
              filteredAndSearchedTasks.map((task) => {
                console.log(task.title,task.assignedTo);
                return(
                <tr key={task._id} className="bg-white border-b hover:bg-gray-50">
                  <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                    {task.title}
                  </th>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
                        task.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : task.status === "in-progress"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {task.status.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                      {task.assignedBy?.name || 'N/A'}
                  </td>

                  <td className="px-6 py-4">
                    {/* {users.find((u) => u._id.$oid === task.assignedTo?._id)?.name || "Unassigned"} */}
                    {/* {users.find((u) => u._id.$oid === task.assignedTo)?.name || "Unassigned"} */}
                    {employees.find((emp) => emp._id === (typeof task.assignedTo === "string" ? task.assignedTo : task.assignedTo?._id))?.name || "Unassigned"}
                    {/* {console.log(task.assignedTo?.name)} */}
                    {/* {task.assignedTo?.name  || "Unassigned"} */}
                  </td>
                  <td className="px-6 py-4 capitalize">
                    {task.priority}
                  </td>
                  <td className="px-6 py-4">
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString("en-IN", {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          timeZone: "Asia/Kolkata",
                        })
                      : "No due date"}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingTask(task)}
                      >
                        <FaEdit />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewingTask(task)}
                      >
                        <FaRegEye />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteTask(task._id)}
                      >
                        <MdDelete />
                      </Button>
                      
                    </div>
                  </td>
                </tr>
              )})
            )}
          </tbody>
        </table>
      </div>
{/* End of replacement code */}
        
      </div>
    </div>
  );
};


export default TasksPage;
