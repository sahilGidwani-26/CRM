export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  location: string;
  price: number;
  category: string;
  description?: string;
  lastUpdated: string;
  createdAt: string;
  purchasePrice: number;
  sellingPrice: number;
  tax: string;
  warranty: string;
  includesTax: boolean;
}

// Add other interfaces as needed
export interface Customer {
  id: string;
  name: string;
  email: string;
  // Add other customer fields
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  status: string;
  // Add other lead fields
}