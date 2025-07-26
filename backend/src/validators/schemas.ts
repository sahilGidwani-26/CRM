import z from 'zod';

export const subscriptionPlanSchema = z.object({
  name: z.string().min(1, 'Plan name is required'),
  description: z.string().min(1, 'Description is required'),
  billingCycle: z.array(
    z.object({
      tenure: z.enum(['monthly', 'yearly', 'quarterly', 'half-yearly'], { message: 'Invalid tenure' }),
      price: z.number().min(0, 'Price must be non-negative'),
    })
  ).min(1, 'At least one billing cycle is required'),
  modules: z.array(z.string()).min(1, 'At least one module is required'), // Changed from features
  maxUsers: z.number().min(1, 'Max users must be at least 1'),
  maxTenants: z.number().min(1, 'Max tenants must be at least 1').optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const createTenantSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  subdomain: z.string().min(1, 'Subdomain is required').regex(/^[a-z0-9-]+$/, 'Subdomain must be alphanumeric with hyphens'),
  subscriptionPlanId: z.string().min(1, 'Subscription plan ID is required'),
  adminName: z.string().min(1, 'Admin name is required'),
  adminEmail: z.string().email('Invalid email address'),
  adminPassword: z.string().min(6, 'Password must be at least 6 characters'),
  modules: z.array(z.enum(['customers', 'leads', 'quotations', 'sales-orders', 'inventory', 'amc', 'tasks'])).optional(),
  logoUrl: z.string().url('Invalid logo URL').optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid primary color').optional(),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid secondary color').optional(),
});

export const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'sales', 'technician'], { message: 'Invalid role' }),
});


export const tenantRegistrationSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  subdomain: z.string().min(3, 'Subdomain must be at least 3 characters').regex(/^[a-z0-9]+$/, 'Subdomain must be alphanumeric'),
  subscriptionPlanId: z.string().min(1, 'Subscription plan ID is required'),
  adminName: z.string().min(2, 'Admin name must be at least 2 characters'),
  adminEmail: z.string().email('Invalid email address'),
  adminPassword: z.string().min(6, 'Password must be at least 6 characters'),
  logoUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  billingCycle: z.enum(['monthly', 'yearly', 'quarterly', 'half-yearly']).optional(),
  modules: z
    .array(z.enum(['inventory', 'sales', 'leads', 'customers', 'quotations', 'sales-orders', 'amcs', 'tasks', 'expenses', 'employee']))
    .optional(),
});

export const createEmployeeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.object({
    primary: z.string().min(10, 'Primary phone must be at least 10 digits'),
    secondary: z.string().min(10, 'Secondary phone must be at least 10 digits').optional(),
  }),
  aadharNumber: z.string().min(12, 'Aadhar number must be 12 digits'),
  dob: z.string().refine((date) => !isNaN(Date.parse(date)), 'Invalid date of birth'),
  address: z.object({
    street: z.string().min(1, 'Street is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().min(6, 'Postal code must be at least 6 digits'),
    country: z.string().min(1, 'Country is required'),
  }),
  bankDetails: z.object({
    accountName: z.string().min(1, 'Account name is required'),
    accountNumber: z.string().min(9, 'Account number must be at least 9 digits'),
    bankName: z.string().min(1, 'Bank name is required'),
    branch: z.string().min(1, 'Branch is required'),
    ifscCode: z.string().min(11, 'IFSC code must be 11 characters'),
  }),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  jobTitle: z.string().min(1, 'Job title is required'),
  department: z.string().min(1, 'Department is required'),
  role: z.enum(['admin', 'technician', 'account', 'marketing', 'sales'], { message: 'Invalid role' }).default('sales'),
});

export const taskSchema = z.object({
  assignedTo: z.string().min(1, 'Assigned user ID is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(['open', 'in-progress', 'completed']).optional().default('open'),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  customer: z.string().optional(), // Customer ID
});


export const salesOrderSchema = z.object({
  customerId: z.string().min(1),
  orderNumber: z.string().min(1),
  quotationId: z.string().optional(),
  referredBy: z.string().optional(),
  items: z.array(
    z.object({
      partName: z.string().min(1),
      serialNumber: z.string().optional(),
      description: z.string().min(1),
      quantity: z.number().min(1),
      rate: z.number().min(0),
      warranty: z.enum(['1 Month', '6 Month', '1 Year', '2 Year']),
      gstAmount: z.number().min(0),
      total: z.number().min(0),
    })
  ),
  totalAmount: z.number().min(0),
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered']).optional(),
});


const jobSchema = z.object({
  customer: z.string().min(1, "Customer ID is required"),
  source: z.string().min(1, "Source is required"),
  referredBy: z.string().optional(),
  serviceType: z.enum(["Carried by User", "Courier", "On Site", "Pickup"], { message: "Invalid service type" }),
  jobType: z.enum(["AMC", "Free", "No Warranty", "Return", "Warranty"], { message: "Invalid job type" }),
  assignee: z.string().min(1, "Assignee ID is required"),
  deviceInfo: z.object({
    deviceType: z.enum(["Laptop", "Desktop", "All in One", "Monitor", "Projector", "CCTV", "Motherboard", "Printer"], {
      message: "Invalid device type",
    }),
    deviceBrand: z.string().min(1, "Device brand is required"),
    deviceModel: z.string().min(1, "Device model is required"),
    serialNumber: z.string().min(1, "Serial number is required"),
    accessories: z.string().optional(),
    storageLocation: z.string().optional(),
    devicePassword: z.string().optional(),
  }),
  serviceInfo: z.object({
    service: z.string().optional(),
    tags: z.array(z.string()).optional(),
    hardwareConfigurations: z.string().optional(),
    remarks: z.string().optional(),
  }),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  dueDate: z.string().optional(),
  comments: z.array(z.string()).optional(),
});