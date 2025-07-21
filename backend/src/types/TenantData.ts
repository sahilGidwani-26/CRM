export interface TenantData {
  _id: string;
  companyName: string;
  subdomain: string;
  status: 'active' | 'inactive' | 'suspended';
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  modules: string[];
  subscriptionPlan: string;
  billingCycle?: 'monthly' | 'yearly';
  subscriptionStart: Date;
  subscriptionEnd: Date;
  createdAt: Date;
  updatedAt: Date;
}
