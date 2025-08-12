import { Schema, model } from 'mongoose';

const CounterSchema = new Schema({
  _id: String,  // e.g., 'quotation_<tenantId>'
  seq: { type: Number, default: 0 },
});

export default model('Counter', CounterSchema);