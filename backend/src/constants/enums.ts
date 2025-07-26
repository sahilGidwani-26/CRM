export const BillingCycleEnum = ['monthly', 'yearly'] as const;
export type BillingCycle = (typeof BillingCycleEnum)[number];
