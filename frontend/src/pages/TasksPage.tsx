import React, { useState } from "react";
// import {
//   useGetTasksQuery,
//   useAddTaskMutation,
//   useUpdateTaskMutation,
//   useDeleteTaskMutation,
// } from "@/redux/api/taskApi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useAddTaskMutation, useDeleteTaskMutation, useGetTasksQuery, useUpdateTaskMutation } from "@/redux/api/TaskApi";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: "To Do" | "In Progress" | "Done";
  priority: "Low" | "Medium" | "High";
  dueDate?: string;
  createdAt?: string;
}

const TasksPage: React.FC = () => {
  const { data = [] } = useGetTasksQuery();
  const [addTask] = useAddTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();

  const [open, setOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Task["status"]>("To Do");
  const [priority, setPriority] = useState<Task["priority"]>("Medium");
  const [editId, setEditId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState("");



  const handleSubmit = async () => {
    const payload = {
      title: taskTitle,
      description,
      status,
      priority,
      dueDate,
    };

    if (editId) {
      await updateTask({ id: editId, ...payload });
    } else {
      await addTask(payload);
    }

    resetForm();
  };

  const resetForm = () => {
    setTaskTitle("");
    setDescription("");
    setStatus("To Do");
    setPriority("Medium");
    setEditId(null);
    setOpen(false);
  };

  const handleEdit = (task: Task) => {
    setTaskTitle(task.title);
    setDescription(task.description || "");
    setStatus(task.status);
    setPriority(task.priority);
    setEditId(task.id);
    setOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteTask({ id });
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Task Manager</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Add Task</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editId ? "Update Task" : "Add Task"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
              />
              <Textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <Select
                value={status}
                onValueChange={(value) => setStatus(value as Task["status"])}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="To Do">To Do</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Done">Done</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={priority}
                onValueChange={(value) => setPriority(value as Task["priority"])}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button onClick={handleSubmit}>
                  {editId ? "Update" : "Add"}
                </Button>
                <DialogClose asChild>
                  <Button variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                </DialogClose>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data as Task[]).map((task) => (
          <div
            key={task.id}
            className="bg-white p-4 rounded-xl shadow-md border"
          >
            <h3 className="text-lg font-semibold">{task.title}</h3>
            <p className="text-sm text-gray-600">
              {task.description || "No description"}
            </p>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-blue-600">{task.status}</span>
              <span className="text-green-600">{task.priority}</span>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button size="sm" onClick={() => handleEdit(task)}>
                Edit
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(task.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TasksPage;