import Counter from '../src/models/Counter.model';

export async function getNextQuotationNumber(tenantId: string): Promise<string> {
  const counterId = `quotation_${tenantId}`;
  const counter = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const seq = counter.seq;
  return `QUO-${String(seq).padStart(4, '0')}`;  // e.g., QUO-0001
}