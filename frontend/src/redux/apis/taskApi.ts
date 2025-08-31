import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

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
  // assignedTo: string;
  assignedBy: User;
  description: string;
  status: 'open' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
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

//Helper Interface
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error: any;
}
interface Employee {
  _id: string;
  name: string;
}

export const taskApi = createApi({
  reducerPath: 'taskApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api/tasks',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      const tenantId = localStorage.getItem('tenantId');
      const loginData = localStorage.getItem('loginData');
      
      console.log(loginData)

      if (!token) {
        console.error('No authentication token found. Please log in.');
        throw new Error('Authentication required');
      }

      if (!tenantId) {
        console.error('No tenant ID found. Please select a tenant.');
        throw new Error('Tenant selection required');
      }

      headers.set('Authorization', `Bearer ${token}`);
      headers.set('x-tenant-id', tenantId);

      return headers;
    },
  }),
  tagTypes: ['task'],
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], void>({
      query: () => ({
        // url: '/get-all-tasks',
        url: '/',
        method: 'GET',
      }),
      transformResponse: (response: { tasks: Task[] }) => {
        console.log("1. Inside transformResponse. API response: ", response);
        console.log("2. Returning response.tasks", response.tasks);
       return response.tasks
      },
      // transformResponse: (response: ApiResponse<Task[]>) => {
      //   return Array.isArray(response.data) ? response.data : [];
      // },
      providesTags: ['task'],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error: any) {
          if (error.error?.status === 401) {
            console.error('Authentication failed. Redirecting to login...');
            // Redirect to login page
            window.location.href = '/login';
          }
        }
      },
    }),

    addTask: builder.mutation<Task, NewTask>({
      query: (taskData) => ({
        url: '/create-task',
        method: 'POST',
        body: taskData,
      }),
      invalidatesTags: ['task'],
    }),

    updateTask: builder.mutation<Task, UpdateTask>({
      query: ({ _id, ...rest }) => ({
        url: `/update-task/${_id}`,
        method: 'PUT',
        body: rest,
      }),
      invalidatesTags: ['task'],
    }),

    deleteTask: builder.mutation<{ success: boolean; taskId: string }, { id: string }>({
      query: ({ id }) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['task'],
    }),
  }),
});

export const {
  useAddTaskMutation,
  useDeleteTaskMutation,
  useGetTasksQuery,
  useUpdateTaskMutation,
} = taskApi;