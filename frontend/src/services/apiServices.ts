// import API from '../services/api';

// interface BackendInventoryItem {
//   _id: string;
//   tenantId: string;
//   productName: string;
//   sku: string;
//   quantity: number;
//   unitPrice: number;
//   createdAt: string;
//   updatedAt: string;
//   __v: number;
// }

// interface InventoryItem {
//   id: string;
//   name: string;
//   sku: string;
//   quantity: number;
//   location: string;
//   price: number;
//   category: string;
//   description?: string;
//   lastUpdated: string;
//   createdAt: string;
//   purchasePrice: number;
//   sellingPrice: number;
//   tax: string;
//   warranty: string;
//   includesTax: boolean;
// }

// interface Customer {
//   _id?: string;
//   customerName: string;
//   email: string;
//   phone?: string;
//   address?: string;
//   gstNumber?: string;
// }

// interface ApiResponse<T> {
//   success: boolean;
//   message: string;
//   data: T;
// }


// const dummyLocations = ['Warehouse A', 'Warehouse B', 'Store Front', 'Back Room'];
// const dummyCategories = ['High', 'Medium', 'Low', 'Networking', 'Components', 'Storage', 'Peripherals', 'Consumables', 'Software'];

// export const apiService = {
//   // Inventory API Methods
//   getInventoryItems: async (): Promise<InventoryItem[]> => {
//     try {
//       const response = await API.get<ApiResponse<BackendInventoryItem[]>>('/inventory');
//       console.log("____________________", response);
//       // Handle both possible response structures
//       const items = Array.isArray(response.data.data) ? response.data.data : Array.isArray(response.data) ? response.data : [];
//       return items.map((item: BackendInventoryItem) => ({
//         id: item._id,
//         name: item.productName,
//         sku: item.sku,
//         quantity: item.quantity,
//         location: 'Warehouse A', // Default since backend doesn't provide
//         price: item.unitPrice,
//         category: 'Medium', // Default since backend doesn't provide
//         description: '', // Default since backend doesn't provide
//         lastUpdated: item.updatedAt,
//         createdAt: item.createdAt,
//         purchasePrice: item.unitPrice * 0.8, // Assume 80% of unitPrice
//         sellingPrice: item.unitPrice * 1.2, // Assume 120% of unitPrice
//         tax: '18%', // Default tax rate
//         warranty: '1 Year', // Default warranty
//         includesTax: true, // Default to true
//       }));
//     } catch (error) {
//       console.error('Error fetching inventory items:', error);
//       throw error;
//     }
//   },

//   createInventoryItem: async (item: Omit<InventoryItem, 'id' | 'createdAt' | 'lastUpdated'>): Promise<InventoryItem> => {
//     try {
//       // Map frontend item to backend format
//       const backendItem: Partial<BackendInventoryItem> = {
//         productName: item.name,
//         sku: item.sku,
//         quantity: item.quantity,
//         unitPrice: item.price,
//         // Only include fields the backend expects
//       };
//       const response = await API.post<ApiResponse<BackendInventoryItem>>('/inventory', backendItem);
//       const newItem = response.data.data || response.data; // Handle both response structures
//       return {
//         id: (newItem as BackendInventoryItem)._id,
//         name: (newItem as BackendInventoryItem).productName,
//         sku: (newItem as BackendInventoryItem).sku,
//         quantity: (newItem as BackendInventoryItem).quantity,
//         location: item.location, // Preserve frontend-provided value
//         price: (newItem as BackendInventoryItem).unitPrice,
//         category: item.category, // Preserve frontend-provided value
//         description: item.description || '', // Preserve frontend-provided value
//         lastUpdated: (newItem as BackendInventoryItem).updatedAt,
//         createdAt: (newItem as BackendInventoryItem).createdAt,
//         purchasePrice: item.purchasePrice, // Preserve frontend-provided value
//         sellingPrice: item.sellingPrice, // Preserve frontend-provided value
//         tax: item.tax, // Preserve frontend-provided value
//         warranty: item.warranty, // Preserve frontend-provided value
//         includesTax: item.includesTax, // Preserve frontend-provided value
//       };
//     } catch (error) {
//       console.error('Error creating inventory item:', error);
//       throw error;
//     }
//   },

//   updateInventoryItem: async (id: string, item: Partial<InventoryItem>): Promise<InventoryItem> => {
//     try {
//       // Map frontend item to backend format
//       const backendItem: Partial<BackendInventoryItem> = {
//         productName: item.name,
//         sku: item.sku,
//         quantity: item.quantity,
//         unitPrice: item.price,
//         // Only include fields the backend expects
//       };
//       const response = await API.put<ApiResponse<BackendInventoryItem>>(`/inventory/${id}`, backendItem);
//       const updatedItem = response.data.data || response.data; // Handle both response structures
//       return {
//         id: (updatedItem as BackendInventoryItem)._id,
//         name: (updatedItem as BackendInventoryItem).productName,
//         sku: (updatedItem as BackendInventoryItem).sku,
//         quantity: (updatedItem as BackendInventoryItem).quantity,
//         location: item.location || 'Warehouse A', // Preserve frontend-provided value or default
//         price: (updatedItem as BackendInventoryItem).unitPrice,
//         category: item.category || 'Medium', // Preserve frontend-provided value or default
//         description: item.description || '', // Preserve frontend-provided value or default
//         lastUpdated: (updatedItem as BackendInventoryItem).updatedAt,
//         createdAt: (updatedItem as BackendInventoryItem).createdAt,
//         purchasePrice: item.purchasePrice || (updatedItem as BackendInventoryItem).unitPrice * 0.8, // Preserve or default
//         sellingPrice: item.sellingPrice || (updatedItem as BackendInventoryItem).unitPrice * 1.2, // Preserve or default
//         tax: item.tax || '18%', // Preserve or default
//         warranty: item.warranty || '1 Year', // Preserve or default
//         includesTax: item.includesTax !== undefined ? item.includesTax : true, // Preserve or default
//       };
//     } catch (error) {
//       console.error('Error updating inventory item:', error);
//       throw error;
//     }
//   },

//   deleteInventoryItem: async (id: string): Promise<void> => {
//     try {
//       await API.delete(`/inventory/${id}`);
//     } catch (error) {
//       console.error('Error deleting inventory item:', error);
//       throw error;
//     }
//   },

//   getLocations: async (): Promise<string[]> => {
//     try {
//       const response = await API.get<ApiResponse<string[]>>('/locations');
//       return response.data.data || response.data; // Handle both response structures
//     } catch (error) {
//       console.error('Error fetching locations, using dummy data:', error);
//       return dummyLocations;
//     }
//   },

//   getCategories: async (): Promise<string[]> => {
//     try {
//       const response = await API.get<ApiResponse<string[]>>('/categories');
//       return response.data.data || response.data; // Handle both response structures
//     } catch (error) {
//       console.error('Error fetching categories, using dummy data:', error);
//       return dummyCategories;
//     }
//   },

//   // Customer API Methods
//   getCustomers: async () => {
//     try {
//       const response = await API.get('/customers');
//       return response.data.data || response.data; // Handle both response structures
//     } catch (error) {
//       console.error('Error fetching customers:', error);
//       throw error;
//     }
//   },

//   // Lead API Methods
//   getLeads: async () => {
//     try {
//       const response = await API.get('/leads');
//       return response.data.data || response.data; // Handle both response structures
//     } catch (error) {
//       console.error('Error fetching leads:', error);
//       throw error;
//     }
//   },

//   // async createCustomer(item: { customerName: string; email: string; phone?: string; address?: string; gstNumber?: string; }) {
//   //   const res = await API.post<ApiResponse<any>>('/customers', item);
//   //   return res.data;
//   // },

//   // async updateCustomer(id: string, item: Partial<{ customerName: string; email: string; phone: string; address: string; gstNumber: string; }>) {
//   //   const res = await API.put<ApiResponse<any>>(`/customers/${id}`, item);
//   //   return res.data;
//   // },

//   async createCustomer(item: { customerName: string; email: string; phone?: string; address?: string; gstNumber?: string; }) {
//     const res = await API.post<ApiResponse<{ customer: Customer }>>('/customers', item);
//     return res.data.data.customer;
//   },

//   async updateCustomer(id: string, item: Partial<Customer>) {
//     const res = await API.put<ApiResponse<{ customer: Customer }>>(`/customers/${id}`, item);
//     return res.data.data.customer;
//   },

//   async deleteCustomer(id: string) {
//     await API.delete(`/customers/${id}`);
//   },

// };

// export default apiService;


// api.ts
import axios from 'axios';
import type { AxiosRequestConfig, Method } from 'axios'; // ✅ type-only import


const API = axios.create({
  baseURL: 'http://localhost:5000/api', // Change to your prod URL
});

// Request interceptor for adding token/tenant headers
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const tenantId = localStorage.getItem('tenantId');

  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (tenantId) config.headers['x-tenant-id'] = tenantId;

  return config;
});

// Generic API function
export async function apiService<T>(
  method: Method,
  endpoint: string,
  payload?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await API.request<T>({
    url: endpoint,
    method,
    data: payload,
    ...config,
  });
  return response.data;
}

export default API;
