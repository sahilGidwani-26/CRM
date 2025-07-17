import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface Task {
    id: string;
    title: string;
    description?: string;
    completed?: boolean;
}



export interface UpdateTask {
    id: string;
    title?: string;
    description?: string;
    completed?: boolean;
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
        baseUrl: "http://localhost:5000/api/tasks"
    }),
    tagTypes: ["task"],
    endpoints: (builder) => ({
        getTasks: builder.query<Task[], void>({
            query: () => ({
                url: "/get-all-tasks",
                method: "GET",
            }),
            transformResponse: (response: { result: Task[] }) => response.result,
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
            query: ({ id, ...rest }) => ({
                url: `update-task/${id}`,
                method: "PUT",
                body: rest,
            }),
            invalidatesTags: ["task"],
        }),

        deleteTask: builder.mutation<{ success: boolean; id: string }, { id: string }>({
            query: ({ id }) => ({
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
} = taskApi;