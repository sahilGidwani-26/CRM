import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

interface CreateUserInput {
    leadType: string;
    leadName: string;
    leadSource: string;
    referredBy: string;
    mobile: string;
    email: string;
    phone: string;
    contactPerson: string;
    nextFollowUp: Date | null;
    assignee: string;
}

interface CreateUserResponse {
    message: string;
}

export const leadApi = createApi({
    reducerPath: 'leadApi',
    baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/' }),
    endpoints: (builder) => ({
        createUser: builder.mutation<CreateUserResponse, CreateUserInput>({
            query: (userData) => ({
                url: 'leads',
                method: 'POST',
                body: userData,
            }),
        }),
    }),
});

export const { useCreateUserMutation } = leadApi;
