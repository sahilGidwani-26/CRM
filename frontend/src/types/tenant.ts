export interface Tenant {
  id: string;
  companyName: string;
  logoUrl?: string;
  status?: string;
  modules?: string[];
  primaryColor?: string;
  secondaryColor?: string;
  subscriptionPlan?: string;
  billingCycle?: string;
  subscriptionStart?: string;
  subscriptionEnd?: string;
  createdAt?: string;
  updatedAt?: string;
}