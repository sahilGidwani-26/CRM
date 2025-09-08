export interface AMC {
  _id: string;
  tenantId?: string;
  customerId?: string | { _id: string; name: string }; 
  contractNumber: string;
  customername: string;
  startDate: string;
  endDate: string;
  price: number;
  details?: string;
  status: "active" | "expired" | "pending" | "cancelled";
  serviceFrequency: "monthly" | "quarterly" | "half-yearly" | "annually";
  createdAt: string;
  updatedAt: string;
}