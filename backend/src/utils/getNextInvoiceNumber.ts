import Counter from '../models/Counter.model';

export async function getNextInvoiceNumber(tenantId: string): Promise<string> {
  const counterId = `invoice_${tenantId}`;
  const counter = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const seq = counter.seq;
  return `INV-${String(seq).padStart(4, '0')}`;
}
