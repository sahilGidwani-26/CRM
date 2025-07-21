import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/query/react";

// Define the Task interface for type safety and clarity
interface User {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
}

export interface Task {
  _id: string;
  title: string;
  assignedTo: User;
  description: string;
  status: "open" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
  dueDate: string;
  createdAt: string;
}

export interface UpdateTask {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  status: string;
  priority: string;
}

export interface NewTask {
  title: string;
  description: string;
  dueDate: string;
  status: string;
  priority: string;
}

export const taskApi = createApi({
  reducerPath: "taskApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:5000/api/tasks",
  }),
  tagTypes: ["task"],
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], void>({
      query: () => ({
        url: "/get-all-tasks",
        method: "GET",
      }),
      transformResponse: (response: {tasks: Task[]}) => response.tasks,
      providesTags: ["task"],
    }),

    // taskApi.ts
    addTask: builder.mutation<Task, NewTask>({
      query: (taskData) => ({
        url: "/create-task",
        method: "POST",
        body: taskData,
      }),
      invalidatesTags: ["task"],
    }),

    updateTask: builder.mutation<Task, UpdateTask>({
      query: ({_id, ...rest}) => ({
        url: `update-task/${_id}`,
        method: "PUT",
        body: rest,
      }),
      invalidatesTags: ["task"],
    }),

    deleteTask: builder.mutation<
      {success: boolean; taskId: string},
      {id: string}
    >({
      query: ({id}) => ({
        url: `delete-task/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["task"],
    }),
  }),
});

export const {
  useAddTaskMutation,
  useDeleteTaskMutation,
  useGetTasksQuery,
  useUpdateTaskMutation,
} = taskApi;
