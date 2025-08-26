// src/types/tenant.ts
export interface Tenant {
  id: string;
  companyName: string;
  logoUrl?: string;
  status?: string;
  modules?: string[];
  primaryColor?: string;
  secondaryColor?: string;
}
