import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Define the User type based on what the API returns
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

// Define the structure of the response for getUser
interface GetUserResponse {
  user: User;
}

// Define the arguments for the updateUser mutation
interface UpdateUserArgs {
  userId: string;
  userData: {
    name: string;
    phone: string;
  };
}

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_API_URL}/api/users`, // Base URL for user endpoints
    prepareHeaders: (headers) => {
      // Reuse the same header logic as taskApi to ensure authentication
      const token = localStorage.getItem('token');
      // Safely parse loginData to get tenantId
      const loginDataString = localStorage.getItem('loginData');
      const tenantId = loginDataString ? JSON.parse(loginDataString)?.tenant?.id : null;

      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (tenantId) {
        headers.set('x-tenant-id', tenantId);
      }
      return headers;
    },
  }),
  tagTypes: ['User'], // Define a tag for caching user data
  endpoints: (builder) => ({
    getUser: builder.query<GetUserResponse, string>({
      query: (userId) => ({
        url: `/${userId}`,
        method: 'GET'
      }),
      // providesTags: (result, error, id) => [{ type: 'User', id }],
      providesTags: (_result, _error, id) => [{ type: 'User', id }],

    }),
    updateUser: builder.mutation<User, UpdateUserArgs>({
      query: ({ userId, userData }) => ({
        url: `/${userId}`,
        method: 'PUT',
        body: userData,
      }),
      // Invalidate the user cache upon successful update to refetch data
      // invalidatesTags: (result, error, { userId }) => [{ type: 'User', id: userId }],
      invalidatesTags: (_result, _error, { userId }) => [{ type: 'User', id: userId }],
    }),
  }),
});

// Export the auto-generated hooks for use in your components
export const { useGetUserQuery, useUpdateUserMutation } = userApi;
