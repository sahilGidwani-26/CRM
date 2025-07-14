// src/constants/enums.ts
export const BillingCycleEnum = ['monthly', 'yearly'] as const;
export type BillingCycle = (typeof BillingCycleEnum)[number];
