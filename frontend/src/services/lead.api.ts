import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from './store';

interface Lead {
  _id: string;
  tenantId: string;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
    status: 'new' | 'contacted' | 'qualified' | 'lost';
    source?: string;
    followUpDate?: string;
    leadType?: string;
    leadName?: string;
    leadSource?: string;
    referredBy?: string;
    mobile?: string;
    contactPerson?: string;
    nextFollowUp?: string;
    assignee?: string;
  };
  customFields: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error: string | null;
}

export const leadApi = createApi({
  reducerPath: 'leadApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api',
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      const token = state.auth?.token;
      const tenantId = state.auth?.tenantId;

      if (token) headers.set('Authorization', `Bearer ${token}`);
      if (tenantId) headers.set('x-tenant-id', tenantId);

      return headers;
    },
  }),
  tagTypes: ['Leads'],
  endpoints: (builder) => ({
    getLeads: builder.query<ApiResponse<Lead[]>, void>({
      query: () => '/leads',
      providesTags: ['Leads'],
    }),
    createLead: builder.mutation<ApiResponse<Lead>, { data: any }>({
      query: ({ data }) => ({
        url: '/leads',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Leads'],
    }),
    updateLead: builder.mutation<ApiResponse<Lead>, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/leads/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Leads'],
    }),
    deleteLead: builder.mutation<void, { id: string }>({
      query: ({ id }) => ({
        url: `/leads/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Leads'],
    }),
  }),
});

export const {
  useGetLeadsQuery,
  useCreateLeadMutation,
  useUpdateLeadMutation,
  useDeleteLeadMutation,
} = leadApi;