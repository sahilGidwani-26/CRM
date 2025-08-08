export interface Lead {
  _id: string;
  tenantId: string;
  fixedFields: {
    name: string;
    email?: string;
    phone?: string;
    status: string;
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
